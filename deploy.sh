#!/usr/bin/env bash
#
# 部署：提交源码 → 构建 → 产物校验 → 推送 → rsync 上传 → 线上探活
#
# 提交排在最前不是顺序偏好：sitemap 的 lastmod 取自 git 提交时间，
# 先构建后提交的话，本次新增的文章在构建时还没入库，
# 查不到提交就写不出 lastmod —— 最需要被重抓的页面反而没有时间戳。
#
# 用法：
#   ./deploy.sh                 完整流程
#   ./deploy.sh --dry-run       构建 + 预览 rsync 会做什么（不上传、不提交）
#   ./deploy.sh --no-git        只部署，不碰 git
#   ./deploy.sh --skip-build    复用已有 dist，跳过构建（不能提交源码）
#   ./deploy.sh -m "说明"       自定义提交信息（默认 update）
#
# 环境变量：
#   DEPLOY_SERVER   服务器地址，默认 root@106.52.236.186
#   DEPLOY_PORT     SSH 端口，默认 2002
#   DEPLOY_DIR      远端目录，默认 /www/wwwroot/oldbird.run
#   RSYNC_DELETE    设 0 保留服务端多余文件（默认 1 = 删除 dist 里已不存在的文件）
#   VERIFY_URL      部署后探活地址，设空字符串可跳过
#
# 说明：--delete-after 会删除远端目录中「产物里没有」的文件。
#       .user.ini / .well-known / .htaccess 已加入排除列表，
#       被排除的文件不会被删除，可放心放置面板或证书验证文件。

set -uo pipefail
SECONDS=0

PROJECT_DIR=$(cd "$(dirname "$0")" && pwd)
BUILD_DIR="$PROJECT_DIR/docs/.vitepress/dist"
BUILD_LOG="$PROJECT_DIR/.deploy-build.log"

DEPLOY_DIR="${DEPLOY_DIR:-/www/wwwroot/oldbird.run}"
SERVER="${DEPLOY_SERVER:-root@106.52.236.186}"
SSH_PORT="${DEPLOY_PORT:-2002}"
RSYNC_DELETE="${RSYNC_DELETE:-1}"
VERIFY_URL="${VERIFY_URL-https://oldbird.run/}"

DRY_RUN=0
DO_GIT=1
DO_BUILD=1
SKIP_BUILD_WARNING_SHOWN=0
COMMIT_MSG="${COMMIT_MSG:-update}"

step() { printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }
ok()   { printf '\033[0;32m  ✔ %s\033[0m\n' "$*"; }
warn() { printf '\033[0;33m  ! %s\033[0m\n' "$*"; }
die()  { printf '\n\033[0;31m✖ %s\033[0m\n' "$*" >&2; exit 1; }

usage() {
  awk 'NR>1 && /^#/ { sub(/^# ?/, ""); print; next } NR>1 { exit }' "$0"
}

while [ $# -gt 0 ]; do
  case "$1" in
    -n|--dry-run)   DRY_RUN=1 ;;
    --no-git)       DO_GIT=0 ;;
    --skip-build)
      DO_BUILD=0
      if [ "$DO_GIT" = 1 ]; then
        DO_GIT=0
        SKIP_BUILD_WARNING_SHOWN=1
      fi
      ;;
    -m|--message)   COMMIT_MSG="${2:-update}"; shift ;;
    -h|--help)      usage; exit 0 ;;
    *)              printf '未知参数：%s\n\n' "$1"; usage; exit 2 ;;
  esac
  shift
done

cd "$PROJECT_DIR" || die "无法进入项目目录：$PROJECT_DIR"

for cmd in yarn git rsync ssh; do
  command -v "$cmd" >/dev/null 2>&1 || die "缺少必需命令：$cmd"
done

# 复用一条 SSH 连接，避免预检和上传各认证一次。
# 路径必须短：%C 展开是 40 位哈希，而 macOS 的 TMPDIR 很长，拼起来会超过
# Unix domain socket 的 104 字节上限，故固定用 /tmp。
SSH_CTL="/tmp/deploy-ssh-%C"
SSH_OPTS=(-p "$SSH_PORT" -o ConnectTimeout=10 -o ControlMaster=auto
          -o "ControlPath=$SSH_CTL" -o ControlPersist=60)
VERIFY_FAILED=""
cleanup() {
  [ -n "$VERIFY_FAILED" ] && rm -f "$VERIFY_FAILED"
  ssh -O exit -o ConnectTimeout=2 -o "ControlPath=$SSH_CTL" "$SERVER" >/dev/null 2>&1 || true
}
trap cleanup EXIT

if [ "$SKIP_BUILD_WARNING_SHOWN" = 1 ]; then
  warn "--skip-build 不执行 Git 提交/推送：复用产物必须对应已提交源码"
fi

# ---------- 1. 提交源码（只落到本地，推送放在构建之后） ----------
if [ "$DO_GIT" = 1 ] && [ "$DRY_RUN" = 0 ]; then
  step "提交源码"
  BRANCH=$(git rev-parse --abbrev-ref HEAD)
  [ "$BRANCH" = "HEAD" ] && die "当前处于 detached HEAD，请先切到分支再部署"
  git add -A
  if git diff --cached --quiet; then
    ok "无源码变更，跳过提交"
  else
    git commit -m "$COMMIT_MSG" >/dev/null || die "提交失败，已中止（未构建、未上传）"
    ok "已提交 $(git log --oneline -1)"
  fi
else
  warn "跳过提交（dry-run 或 --no-git）：本次新增文件的 sitemap lastmod 会退回 frontmatter 日期"
fi

# ---------- 2. 构建 ----------
if [ "$DO_BUILD" = 1 ]; then
  step "构建站点"
  # 陈旧的配置缓存曾导致模块解析复用旧配置，产物里的静态资源会被服务器 404。
  rm -rf docs/.vitepress/cache docs/.vitepress/config.mts.timestamp-*.mjs
  if ! yarn build 2>&1 | tee "$BUILD_LOG"; then
    die "构建失败，已中止（未推送、未上传）。日志：$BUILD_LOG"
  fi
  ok "构建完成"
else
  warn "跳过构建，直接使用已有产物"
fi

find "$BUILD_DIR" -name '.DS_Store' -type f -delete

# ---------- 3. 产物校验 ----------
# 空产 + --delete-after = 清空线上目录，这一步必须拦住
step "校验产物"
[ -f "$BUILD_DIR/index.html" ] || die "产物缺少 index.html：$BUILD_DIR"
FILE_COUNT=$(find "$BUILD_DIR" -type f | wc -l | tr -d ' ')
if [ "$FILE_COUNT" -lt 200 ]; then
  die "产物只有 $FILE_COUNT 个文件，疑似构建不完整，已中止以免误删服务端文件"
fi
ok "$FILE_COUNT 个文件"

# sitemap.xml 由 VitePress 在每次构建时重新生成（流式写入，进程退出才落盘）。
# 这里卡一道，避免把缺失或残缺的 sitemap 推上线。
SITEMAP="$BUILD_DIR/sitemap.xml"
[ -f "$SITEMAP" ] || die "产物缺少 sitemap.xml：$SITEMAP"
SITEMAP_URLS=$(grep -o '<loc>' "$SITEMAP" | wc -l | tr -d ' ')
if [ "$SITEMAP_URLS" -lt 100 ]; then
  die "sitemap.xml 只有 $SITEMAP_URLS 条 URL，疑似生成不完整，已中止"
fi
ok "sitemap.xml $SITEMAP_URLS 条 URL"

# ---------- 4. 推送（构建已通过，再推源码，保证线上产物有对应提交） ----------
if [ "$DO_GIT" = 1 ] && [ "$DRY_RUN" = 0 ]; then
  step "推送源码"
  BRANCH=$(git rev-parse --abbrev-ref HEAD)
  if ! git push origin "$BRANCH"; then
    die "推送失败，已中止（未上传）。线上仍为旧版本，修复后重跑即可"
  fi
  ok "已推送 origin/$BRANCH"
fi

# ---------- 5. 服务器预检 ----------
step "检查目标目录"
ssh "${SSH_OPTS[@]}" "$SERVER" "test -d '$DEPLOY_DIR'"
case $? in
  0)   ok "$SERVER:$DEPLOY_DIR" ;;
  255) die "SSH 连接失败：$SERVER:$SSH_PORT" ;;
  *)   die "目标目录不存在：$SERVER:${DEPLOY_DIR}（避免误建目录，需先手动创建）" ;;
esac

# ---------- 6. 上传 ----------
step "上传到 $SERVER:$DEPLOY_DIR"
# 注意：不要把 .DS_Store 加进排除列表——被排除的文件不会删除，
# 会让只剩 .DS_Store 的旧目录删不掉（cannot delete non-empty directory）。
RSYNC_ARGS=(-az --human-readable --stats --itemize-changes
            --exclude=/.user.ini --exclude=/.well-known/***
            --exclude=/.htaccess --exclude='*.log')
[ "$RSYNC_DELETE" = 1 ] && RSYNC_ARGS+=(--delete-after)
[ "$DRY_RUN" = 1 ] && RSYNC_ARGS+=(--dry-run)

if ! rsync "${RSYNC_ARGS[@]}" -e "ssh -p $SSH_PORT -o ControlPath=$SSH_CTL" \
     "$BUILD_DIR/" "$SERVER:$DEPLOY_DIR/"; then
  die "上传失败。可重跑本脚本（源码已推送，会跳过提交直接续传）"
fi

if [ "$DRY_RUN" = 1 ]; then
  warn "dry-run：仅预览，未实际上传"
  exit 0
fi
ok "上传完成"

# ---------- 7. 线上探活 ----------
# 探核心静态文件，避免上千个文件拖慢部署。抽样覆盖首页、站点级元数据、
# 一篇文章和一个 hash 资产，分别验证页面路由、重定向、public 文件和构建产物。
if [ -n "$VERIFY_URL" ]; then
  step "线上探活"
  BASE_URL=${VERIFY_URL%/}
  SAMPLE_FILE=$(find "$BUILD_DIR/article" -name index.html -type f | sort | head -1)
  SAMPLE_ASSET=$(find "$BUILD_DIR/assets" -maxdepth 1 -name '*.js' -type f | sort | head -1)
  [ -f "$SAMPLE_FILE" ] || die "产物缺少文章页面，无法抽样探活"
  [ -f "$SAMPLE_ASSET" ] || die "产物缺少主题资产，无法抽样探活"

  SAMPLE_URLS=(
    /
    /robots.txt
    /sitemap.xml
    /rss.xml
    /404.html
    "/article/${SAMPLE_FILE#"${BUILD_DIR}/article/"}"
    "/assets/${SAMPLE_ASSET#"${BUILD_DIR}/assets/"}"
  )
  SAMPLE_URLS=("${SAMPLE_URLS[@]// /%20}")
  VERIFY_FAILED=$(mktemp)

  # HEAD 请求足够检查可访问性，不重复下载 70MB 产物。
  VERIFY_JOBS=0
  for url in "${SAMPLE_URLS[@]}"; do
    (
      code=$(curl -I -sL -g -o /dev/null -m 10 -w '%{http_code}' "$BASE_URL$url" 2>/dev/null || true)
      [ "$code" = 200 ] || printf '%s\t%s\n' "$code" "$url"
    ) >> "$VERIFY_FAILED" &
    VERIFY_JOBS=$((VERIFY_JOBS + 1))
    if [ "$VERIFY_JOBS" -ge 8 ]; then
      wait
      VERIFY_JOBS=0
    fi
  done < "$VERIFY_LIST"
  wait

  if [ -s "$VERIFY_FAILED" ]; then
    die "线上静态文件探活失败：$(wc -l < "$VERIFY_FAILED" | tr -d ' ') 个。示例：
$(head -10 "$VERIFY_FAILED")"
  fi
  ok "${#SAMPLE_URLS[@]} 个核心静态文件全部 200"
fi

printf '\n\033[0;32m部署完成\033[0m  用时 %ss\n' "$SECONDS"
