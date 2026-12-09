---
title: "Let's Encrypt 拿下 67% 的网站，付费证书还在卖什么"
description: "免费和付费证书的加密强度完全一样。企业还在付钱，买的是 OV/EV 的审计凭证、出事能签字的责任方、和管住几百张证书的那套系统。而「一年一签省事」「地址栏显示公司名」这两条理由，2026 年已经不成立了。"
createTime: 2026/12/09 16:40:00
date: 2026-12-09
tags:
    - HTTPS
    - 网络安全
    - 运维
    - 证书
---

# Let's Encrypt 拿下 67% 的网站，付费证书还在卖什么

一张 DV 证书的成本已经压到零。Let's Encrypt 免费签，阿里云一年白送 20 张，Cloudflare 的 Universal SSL 连申请按钮都不用点。按 W3Techs 2026 年 11 月的统计，全球 67.4% 的网站挂的就是 Let's Encrypt 的证书。

那剩下这三成在为什么付钱？

先排除一个最常见的误解：贵的证书加密更强。不成立。TLS 握手时协商的是协议版本和密码套件，密钥长度由你申请证书时选的公钥算法决定。一张免费 DV 证书和一张几千块的 EV 证书，跑出来的 AES-256-GCM 是同一个 AES-256-GCM。

证书里唯一有实质差别的是验证深度。DV 只验你控制这个域名，加一条 DNS TXT 记录就够，全程自动，几分钟出证。OV 要查营业执照、注册地址、法律存续状态，走一到三个工作日。EV 在 OV 之上再加一层人工复核。

三家签的东西受同一套 CA/B 论坛基线要求约束，做同样的年度审计，证书同样要进证书透明日志。免费不等于没人管。

67.4% 这个数字说明的是一件更朴素的事：对绝大多数网站来说，「能证明我是这个域名的主人」就已经够了。

[![五家 CA 按网站数量计的份额，第一名那条最长，末尾那条几乎看不见](/imgs/tls-market.svg)](/imgs/tls-market.svg)

图里最值得看的是首尾两条的长度差。Let's Encrypt 一条横贯面板，DigiCert 只剩一根竖线。但把这张图当成「谁赢了」，会读错，后面第四节会说为什么。

## 2019 年，浏览器把这个差别抹掉了

OV 和 EV 证书曾经有一个非常具体的卖点：地址栏显示公司名，EV 还有一条绿色横条。销售话术是「访客一眼就知道你是正规公司」。

这个卖点在 2019 年 9 月结束。Chrome 77 移除了 EV 指示器，理由说得很直白：它并不能帮用户识别钓鱼站，还占地方。Edge、Safari、Firefox 陆续跟进。今天 DV、OV、EV 在地址栏里长得一模一样，都是一把小锁，公司名要「点锁图标 → 查看证书」才能看到，而几乎没有人会点。

所以 OV/EV 的价值转移到了另一个方向：审计。

等级保护测评、PCI DSS、政府招标的技术清单、某些行业的供应商准入，会明确写「需提供 OV 及以上证书」。这类要求不会因为浏览器改了界面就消失。**它已经从给访客看的信任标志，变成了给审计看的合规凭证。**

这两种东西的采购逻辑完全不同。前者要说服的是用户，后者要说服的是写清单的人。

## 钱还在买的三样东西

责任：Let's Encrypt 没有客服，出事去社区论坛排队。付费 CA 有合同、有 SLA、有赔付上限。DigiCert 的 Secure Site 标的是 175 万美元，Secure Site Pro 是 200 万美元，Sectigo 入门款 PositiveSSL 是 5 万美元，Let's Encrypt 没有赔付条款。

这些条款极少触发，触发条件也苛刻，通常要求你证明损失由证书本身的缺陷直接造成，并且排除间接损失。但对一家每分钟损失可计的公司，法务要的是一份写着金额的合同，不是一个 GitHub issue 链接。

管理：这条最容易被忽略，也是现在最值钱的一条。企业几百上千张证书散在 CDN、负载均衡、容器镜像、IoT 设备、各种 TLS 终结硬件上，和 CMDB 对不上的那部分就是事故来源。Keyfactor 与 Ponemon 2023 年的调查说，77% 的受访企业在 24 个月内至少经历过两次因证书过期导致的重大中断。

另一个 2025 年的行业调查给出了更陡的数字：45% 的组织每周都会遇到证书故障，2022 年这个比例是 12%。这个口径我只找到二手引用，没有原始报告，当参考看。

Venafi、Sectigo CM、DigiCert CertCentral 卖的正是这一层：发现、监控、自动部署、吊销、密钥托管。开源方案有 cert-manager、step-ca、EJBCA，能覆盖大部分场景，代价是要有人维护，并且接受「出了事找社区」。

老客户端：十年前的 Android（7.1 之前）、老版本 Windows、固化 keystore 的嵌入式设备、老 Java 运行时，对 Let's Encrypt 的证书链不友好。ISRG Root X1 进主流信任库是近几年的事。这条对工业设备和 IoT 是真需求，对普通网站基本是伪需求。

## 同一段时间里，钱换了方向

[![两个年份相近、方向相反的行业交易：Entrust 卖出公有证书业务，CyberArk 买入 Venafi](/imgs/tls-deals.svg)](/imgs/tls-deals.svg)

2025 年 1 月，Entrust 宣布把公有证书业务整体卖给 Sectigo。3 月 11 日停止从自有根签发公有 TLS 证书，9 月 18 日迁移完成。官方说法是集中资源到身份、签发和后量子密码数据安全，留下的是私有 PKI、CLM、HSM 和代码签名。

2024 年 10 月，CyberArk 用 15.4 亿美元企业价值买下 Venafi，标的有约 1.5 亿美元年度经常性收入，95% 是订阅。买完改名 CyberArk Certificate Manager。

一家把签发业务卖掉，一家花十五亿买管理平台。**签发在通缩，管理在通胀。**

这里要提醒一句读法。W3Techs 数的是网站，不是钱。DigiCert 在那张榜上从 2022 年的 19.5% 掉到 1.7%，但它卖的是单价几千到上万的 OV/EV 证书，客户是银行和政府，网站数量本来就不该多。份额下滑里有多少是产品线收缩、有多少是统计口径，我没找到能拆开的数据。拿那张图说「DigiCert 衰落了」，是误读。

能确认的只有一件事：网站数量的分布和收入的分布，是两张不同的图。

## 中国还有一道别的门

[![左右两栏对照：Let's Encrypt 提供的算法与密评要求的国密算法，中间标着不兼容](/imgs/tls-guomi.svg)](/imgs/tls-guomi.svg)

前面所有讨论都假设你只需要证明域名归属。在中国，有一部分系统要的不是这个。

《关键信息基础设施商用密码使用管理规定》2025 年 8 月 1 日施行，要求关基运营者每年至少开展一次商用密码应用安全性评估。等保三级及以上系统、关键信息基础设施、财政资金建设的政务系统、金融核心业务，都被要求采用国密算法：签名用 SM2，杂凑用 SM3，对称加密用 SM4，HTTPS 走 TLCP 协议（GB/T 38636-2020）。

Let's Encrypt 只签 RSA 和 ECDSA 证书，不支持 SM2。这跟价格无关，是技术栈不兼容。要过密评，只能买国密证书，配国密网关。这一条没有替代方案。

英文的技术讨论里几乎不会提到它，但在中文语境里它是最硬的付费理由。而且它的理由跟「更安全」无关，跟能不能过验收有关。

补一个现实细节：国密证书的根不在 Chrome、Safari、Firefox 的默认信任库里，纯国密站点用普通浏览器访问会报警。所以很多政企走的是双证书部署，对公网用国际算法，对内部或合规通道用国密。这笔账比「买不买 OV」复杂得多，也贵得多。

## 三条最常听到的理由，已经反过来了

「付费的一年一签，不用折腾续期」。这条在 2026 年 3 月 15 日之后不成立了。CA/B 论坛的 SC-081v3 把公有证书最长有效期压到 200 天，2027 年 3 月降到 100 天，2029 年 3 月降到 47 天。华为云、移动云这些厂商已经改成「订阅服务」：买一年，一年内签两三张，第一张到期前再签第二张。第二张签出来还得自己重新部署，后台公告里专门写了这一句。

**付费不再等于省事。它等于把续期外包给一个仍然要你动手的流程。**

「OV/EV 让访客更信任你」。见上一节，2019 年就没了。

「兼容性更好」。只剩极老设备上成立。

顺带说一句，免费这一侧的额度也在缩水。2024 年 6 月下旬，阿里云把「免费证书」改名「个人测试证书（免费版）」，有效期从 12 个月改成 3 个月，页面还写明不保证 OCSP 稳定性、正式环境建议用付费证书。腾讯云同年 4 月 25 日跟进，华为云的免费测试证书也是 3 个月。

云厂商的免费证书基本是 DigiCert、Sectigo 这类商业 CA 代签的 DV。对它们来说，这不是公益，是付费产品的前置漏斗。

## 免费这一边的代价

[![Let's Encrypt 签发接口十二个月内三次中断的时间线，最新一次是 2026 年 5 月 8 日](/imgs/tls-outage.svg)](/imgs/tls-outage.svg)

不能只说免费的好话。Let's Encrypt 有真实的运维风险。

2026 年 5 月 8 日 18:37 到 21:03 UTC，生产 ACME 接口对所有新订单返回 503。原因是连接 Generation X 和 Generation Y 两个新老根的交叉签名证书缺少 serverAuth 扩展密钥用法。回滚到旧根后恢复，全程约 2 小时 28 分。Cloudflare 的 Universal SSL 直接挂在这条链上，影响面不小。

往前数，2025 年 7 月 21 日全量 API 停了约 7 小时 47 分，2025 年 12 月 16 日停约 45 分钟。十二个月三次。

还有速率限制：同一注册域每 7 天 50 张，同一组标识符每 7 天 5 张，计数是全局的，CDN 服务商替你签的也算在里面。通过 ARI（ACME Renewal Information）协调的续期不占额度，所以稳态下几百个租户子域不成问题，卡住的是上线突发和全量重签。

这两件事叠在一起，答案就清楚了：免费证书的成本不在钱上，在自动化做得好不好。做得好，它的实际风险低于手工管一张一年期的付费证书；做得不好，47 天有效期会把所有侥幸心理都打出来。

## 怎么判断

一个问题就够了：这笔钱买的是让浏览器信任你，还是买了一个能签字盖章的责任方？

前者，免费的完全够用，除非你被国密那条规定卡住。后者，它更接近保险费加运维外包费，值不值要看资产规模和合规清单，跟证书本身没关系了。

免费够用的边界很清楚：你能自动化续期，没有清单要求 OV 及以上，终端不是十年前的设备。

三条都满足还在付费，那多半不是技术判断，是 2015 年的那张采购单没人回头看过。

## 配图与参考

四张图均为本文绘制，数据出处见各图脚注。市场份额取 W3Techs 2026-11-02 的网站占比口径，与厂商营收无关；赔付金额取自各 CA 当前产品页，会随产品线调整。

- [Let's Encrypt: Decreasing Certificate Lifetimes to 45 Days](https://letsencrypt.org/2025/12/02/from-90-to-45) · [Profiles](https://letsencrypt.org/docs/profiles/) · [Rate Limits](https://letsencrypt.org/docs/rate-limits/)
- [CA/Browser Forum Ballot SC-081v3](https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/)
- [W3Techs: SSL Certificate Authority market share](https://w3techs.com/technologies/history_overview/ssl_certificate)
- [Entrust 公有证书业务转让公告](https://www.entrust.com/es/company/newsroom/entrust-sells-public-certificate-business-to-sectigo) · [迁移时间表](https://www.entrust.com/knowledgebase/ssl/ssltls-certificate-installation-instructions-sun-java-system-web-server)
- [CyberArk 收购 Venafi（15.4 亿美元）](https://www.secrss.com/articles/66402)
- [DigiCert SSL 证书对比与赔付额度](https://www.digicert.com/cn/compare-and-buy-ssl-certificates/)
- [关键信息基础设施商用密码使用管理规定（国家密码管理局令第 5 号）](https://www.oscca.gov.cn/sca/xxgk/2025-06/27/content_1061270.shtml)
- [阿里云个人测试证书说明](https://help.aliyun.com/document_detail/458802.htm)
- [Keyfactor / Ponemon《2023 年机器身份管理现状》](https://www.itrus.com.cn/news/8944.html)（数字转引自天威诚信，原始报告未公开全文）
