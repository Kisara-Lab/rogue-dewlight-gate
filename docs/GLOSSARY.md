# Dewlight Gate · Immutable Terminology Glossary（不变术语对照表）

> **Single Source of Truth**: [`src/i18n/glossary.ts`](../src/i18n/glossary.ts)
>
> Total frozen terms: **172** across **14** domains.
> Use `{{term:<id>}}` in translation catalogs for canonical names. Keep the term ID stable when revising one of its spellings. `tests/i18n-glossary.test.ts` verifies all fourteen glossary locales, message parity, and placeholders.
>
> 翻译正文时，可以按语言调整冠词、助词、单复数和句序。角色称号、地名专名和玩法术语沿用本表拼写。文言戏本（`lzh`）与近代白话文（`zh-CN-x-jindai`）均沿用简体中文的 172 个正式术语写法。章回题目、人物说话的口吻与日常界面用语可另作戏拟。新增界面文案应保留消息键、`{参数}` 和标记。标题页、设置、对白和图鉴的展示文本与存档、交互、任务所用的 ID 分开维护。

古英语与西维语的拼读、构词、例句与考据见[两种语言的用词约定](LANGUAGES.md)。

## 1. World, Realms & Locations（世界、疆域与地标）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `dewlight-gate` | 晨露之门 | Dewlight Gate | 朝露の門 | 이슬빛의 문 | La Porte de Rosée | 晨露之门 | 晨露之门 | Deawleohtes Geat | Aural Tor | 有露水的大门 | Chénlù zhī Mén | Jkcromnz Mgzk | アサツユノモン | 晨露之门 | `Morning Dew Door`, `Dew Door`, `Gate of Morning Dew` |
| `origin-continent` | 本源大陆 | Origin Continent | 始原大陸 | 기원의 대륙 | Continent des Origines | 本源大陆 | 本源大陆 | Frumland | Ava Tal | 最早那片大陆 | Běnyuán Dàlù | Uxomot Iutzotktz | シゲンタイリク | 本源大陆 | `Source Continent`, `Root Continent` |
| `sivi-kingdom` | 西维王国 | Sivi Kingdom | シーヴィ王国 | 시비 왕국 | Royaume de Sivi | 西维王国 | 西维王国 | Sivi Cynerice | Sivi Ravan | 西维国 | Xīwéi Wángguó | Yobo Qotmjus | シーヴィオウコク | 西维王国 | `Xivi Kingdom`, `Xiwei Kingdom`, `Civi Kingdom` |
| `sivi` | 西维 | Sivi | シーヴィ | 시비 | Sivi | 西维 | 西维 | Sivi | Sivi | 西维 | Xīwéi | Yobo | シーヴィ | 西维 | `Xivi`, `Xiwei`, `Civi` |
| `dewlight-courtyard` | 晨露庭院 | Dewlight Courtyard | 朝露の中庭 | 이슬빛 정원 | Cour de Rosée | 晨露庭院 | 晨露庭院 | Deawleohtes Geard | Aural Ven | 露水院子 | Chénlù Tíngyuàn | Jkcromnz Iuaxzegxj | アサツユノナカニワ | 晨露庭院 | `Morning Dew Yard` |
| `glass-terrace` | 玻璃阶地 | Glass Terrace | 硝子の段丘 | 유리 계단터 | Terrasse de Verre | 玻璃阶地 | 玻璃阶地 | Glæsstæger | Kirin Tar | 玻璃台阶 | Bōli Jiēdì | Mrgyy Zkxxgik | ガラスノダンキュウ | 玻璃阶地 | — |
| `vine-canopy` | 藤冠高台 | Vine Canopy | 蔓冠の高台 | 덩굴관 고지 | Cime des Lianes | 藤冠高台 | 藤冠高台 | Winbogena Hrof | Leth Oran | 爬满藤的高台 | Téngguān Gāotái | Botk Igtuve | ツルカンムリノタカダイ | 藤冠高台 | — |
| `room-porch` | 露水门廊 | Dewdrop Porch | 露滴の門廊 | 이슬방울 회랑 | Porche de Rosée | 露水门廊 | 露水门廊 | Deawdropa Portic | Auri Talon | 大门底下 | Lùshuǐ Ménláng | Jkcjxuv Vuxin | ロテキノモンロウ | 露水门廊 | — |
| `room-brook` | 蕨叶与浅溪 | Fern & Shallow Brook | 羊歯の浅瀬 | 고사리 여울 | Ruisseau des Fougères | 蕨叶与浅溪 | 蕨叶与浅溪 | Fearn ond Undeop Burna | Fera e Sali Rin | 长着草的小河边 | Juéyè yǔ Qiǎnxī | Lkxt & Yngrruc Hxuuq | シダノアサセ | 蕨叶与浅溪 | — |
| `room-bridge` | 碎镜长桥 | Shattered Mirror Bridge | 砕鏡の長橋 | 깨진 거울 다리 | Pont des Miroirs Brisés | 碎镜长桥 | 碎镜长桥 | Brocena Sceawera Brycg | Kesh Mir Daran | 满地碎镜子的桥 | Suìjìng Chángqiáo | Yngzzkxkj Soxxux Hxojmk | サイキョウノナガハシ | 碎镜长桥 | — |
| `room-greenhouse` | 停驻的温室 | Stilled Conservatory | 静寂の温室 | 고요한 온실 | Serre Silencieuse | 停驻的温室 | 停驻的温室 | Þæt Stille Wyrthus | Sema Viran | 时间停了的暖房 | Tíngzhù de Wēnshì | Yzorrkj Iutykxbgzuxe | セイジャクノオンシツ | 停驻的温室 | — |
| `room-canopy` | 风铃树冠 | Windchime Canopy | 風鈴の樹冠 | 풍경 울리는 나무 꼭대기 | Canopée des Carillons | 风铃树冠 | 风铃树冠 | Windbella Hrof | Vesil Oran | 挂风铃的树顶 | Fēnglíng Shùguān | Cotjinosk Igtuve | フウリンノジュカン | 风铃树冠 | — |
| `room-sanctuary` | 彼此生长的花庭 | Garden of Intertwined Bloom | 花々の寄り添う庭 | 꽃이 어우러진 정원 | Jardin des Fleurs Entrelacées | 彼此生长的花庭 | 彼此生长的花庭 | Geard Geflohtenra Blostma | Selin Lira Ven | 花挨着花的院子 | Bǐcǐ Shēngzhǎng de Huātíng | Mgxjkt ul Otzkxzcotkj Hruus | ハナバナノヨリソウニワ | 彼此生长的花庭 | — |
| `elven-sky-gate` | 精灵天门 | Elven Sky-Gate | エルフの天門 | 엘프의 하늘 관문 | Porte céleste des Elfes | 精灵天门 | 精灵天门 | Ylfa Heofongeat | Eli Saritor | 尖耳朵家天上那扇门 | Jīnglíng Tiānmén | Krbkt Yqe-Mgzk | エルフノテンモン | 精灵天门 | `Elf Heaven Door`, `Sky Door` |
| `abyssal-outland` | 极渊外域 | Abyssal Outland | 極淵外域 | 극연 외곽 | Confins Abyssaux | 极渊外域 | 极渊外域 | Grundes Utland | Gor Vatal | 地底下 | Jíyuān Wàiyù | Gheyygr Uazrgtj | キョクエンガイイキ | 极渊外域 | `Deep Abyss Outside`, `Abyss World`, `Extreme Abyss` |
| `abyssal-outpost` | 渊铁前哨 | Abyssal Outpost | 淵鉄の前哨地 | 심연철 전초기지 | Avant-poste Abyssal | 渊铁前哨 | 渊铁前哨 | Grundisenes Weardsetl | Gorin Vek | 地底看门的地方 | Yuāntiě Qiánshào | Gheyygr Uazvuyz | エンテツノゼンショウチ | 渊铁前哨 | — |
| `abyssal-foundry` | 极渊铸心殿 | Abyssal Foundry | 極淵の鋳造殿 | 극연 주조전 | Fonderie Abyssale | 极渊铸心殿 | 极渊铸心殿 | Grundsmiþþe | Gor Kavan | 地底打铁房 | Jíyuān Zhùxīn Diàn | Gheyygr Luatjxe | キョクエンノチュウゾウデン | 极渊铸心殿 | — |
| `morning-mist-town` | 晨雾驿镇 | Morning Mist Town | 朝霧の宿場町 | 아침안개 역참 | Bourg de Brume-Aube | 晨雾驿镇 | 晨雾驿镇 | Morgenmistes Tun | Aseva Tir | 早上起雾的小镇 | Chénwù Yìzhèn | Suxtotm Soyz Zuct | アサギリノシュクバマチ | 晨雾驿镇 | `Dawn Fog Town`, `Morning Fog Village`, `Mist Post Town` |
| `district-gate-road` | 下山古道 · 北境界碑 | Descent Road · Northern Stele | 下山の古道・北境の界碑 | 하산 옛길 · 북부 경계비 | Route de la Descente · Stèle du Nord | 下山古道 · 北境界碑 | 下山古道 · 北境界碑 | Dunweg · Norðmearcstan | Talu Ran - Nor Kelom | 下山的老路和北边的石碑 | Xiàshān Gǔdào · Běijìng Jièbēi | Jkyiktz Xugj · Tuxznkxt Yzkrk | ゲザンノコドウ・ホッキョウノカイヒ | 下山古道 · 北境界碑 | — |
| `district-outpost-market` | 镇东哨所 · 山麓市集 | East Outpost · Foothill Market | 東の前哨・山麓の市 | 동부 전초기지 · 산기슭 시장 | Avant-poste de l’Est · Marché du Piémont | 镇东哨所 · 山麓市集 | 镇东哨所 · 山麓市集 | Eastweard · Beorgceapstow | Es Vek - Bar Tav | 东边的哨所和山下的集市 | Zhèndōng Shàosuǒ · Shānlù Shìjí | Kgyz Uazvuyz · Luuznorr Sgxqkz | ヒガシノゼンショウ・サンロクノイチ | 镇东哨所 · 山麓市集 | — |
| `district-tavern-quarter` | 晨雾酒馆 · 二楼客栈 | Morning Mist Tavern · Upper Inn | 朝霧の酒場・二階の宿 | 아침안개 선술집 · 이층 여관 | Taverne de Brume-Aube · Auberge à l’étage | 晨雾酒馆 · 二楼客栈 | 晨雾酒馆 · 二楼客栈 | Morgenmistes Ealuhus · Upherebeorg | Aseva Meran - Alta Soran | 镇上酒馆和楼上的客房 | Chénwù Jiǔguǎn · Èrlóu Kèzhàn | Suxtotm Soyz Zgbkxt · Avvkx Ott | アサギリノサカバ・ニカイノヤド | 晨雾酒馆 · 二楼客栈 | — |
| `district-manor-plaza` | 执政官府邸 · 钟楼广场 | Archon Manor · Clocktower Plaza | 執政官邸・鐘楼広場 | 집정관 저택 · 종탑 광장 | Manoir de l’Archonte · Place du Beffroi | 执政官府邸 · 钟楼广场 | 执政官府邸 · 钟楼广场 | Ealdormannes Heall · Belltores Feld | Taren Var - Siltar Del | 管事的家和大钟前的空地 | Zhízhèngguān Fǔdǐ · Zhōnglóu Guǎngchǎng | Gxinut Sgtux · Iruiqzuckx Vrgfg | シッセイカンテイ・ショウロウヒロバ | 执政官府邸 · 钟楼广场 | — |
| `district-windwatch-cliff` | 望风崖 · 王室马车停靠区 | Windwatch Cliff · Royal Carriage | 風見の崖・王室馬車 | 바람굽이 절벽 · 왕실 마차 | Falaise du Guet-des-Vents · Carrosse Royal | 望风崖 · 王室马车停靠区 | 望风崖 · 王室马车停靠区 | Windweardes Clif · Cynewægn | Vevak Baran - Ra Varon | 大风崖和国王家停马车的地方 | Wàngfēng Yá · Wángshì Mǎchē Tíngkàoqū | Cotjcgzin Iroll · Xuegr Igxxogmk | カザミノガケ・オウシツバシャ | 望风崖 · 王室马车停靠区 | — |
| `district-west-broken-road` | 西维古驿断道 · 雾线尽头 | Broken Sivi Post Road · Mist's Edge | 断たれたシーヴィ街道・霧の果て | 끊어진 시비 역참길 · 안개 끝 | Route Postale Brisée de Sivi · Lisière des Brumes | 西维古驿断道 · 雾线尽头 | 西维古驿断道 · 雾线尽头 | Sivi Herepað Tobrocen · Mistgemære | Kesh Sivi Ran - Seva Kel | 西边的断路，雾到这儿就没了 | Xīwéi Gǔyì Duàndào · Wùxiàn Jìntóu | Hxuqkt Yobo Vuyz Xugj · Soyz'y Kjmk | タタレタシーヴィカイドウ・キリノハテ | 西维古驿断道 · 雾线尽头 | — |

## 2. Characters & NPCs（核心角色与镇民）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `elven-sovereign` | 晨星王女 · 艾蕾诺亚 | Morningstar Princess Elenoa | 明けの明星の王女エレノア | 샛별의 왕녀 엘레노아 | Elenoa, princesse de l’Étoile du Matin | 晨星王女 · 艾蕾诺亚 | 晨星王女 · 艾蕾诺亚 | Cyninges Dohtor, Morgensteorra Elenoa | Asel Ralia Elenoa | 大公主艾蕾诺亚 | Chénxīng Wángnǚ · Àilěinuòyà | Suxtotmyzgx Vxotikyy Krktug | アケノミョウジョウノオウジョエレノア | 晨星王女 · 艾蕾诺亚 | `Eleanor`, `Elenora`, `Elven Queen` |
| `moon-princess-serena` | 月之鹿 · 塞蕾娜 | Moon-Stag Serena | 月鹿のセレナ | 달의 사슴 세레나 | Serena, la Biche lunaire | 月之鹿 · 塞蕾娜 | 月之鹿 · 塞蕾娜 | Monanheorot Serena | Lunara Serena | 变成鹿的小公主塞蕾娜 | Yuè zhī Lù · Sàilěinà | Suut-Yzgm Ykxktg | ツキジカノセレナ | 月之鹿 · 塞蕾娜 | `Selena`, `Celena`, `Deer Princess` |
| `west-assassin` | 雾隙无影客 | Mistveil Shadow | 霧隙の無影 | 안개틈의 무영객 | Ombre du Voile de Brume | 雾隙无影客 | 雾隙无影客 | Mistsceadu | Seva Nesh | 雾里连砍你二十刀的 | Wùxì Wúyǐngkè | Soyzbkor Yngjuc | ムゲキノムエイ | 雾隙无影客 | `Fog Gap Ninja`, `Shadowless Man` |
| `npc-guard-allen` | 守村盾兵 · 艾伦 | Watchman Allen | 番兵アレン | 파수꾼 앨런 | Veilleur Allen | 守村盾兵 · 艾伦 | 守村盾兵 · 艾伦 | Tunweard Allen | Tir Vakar Allen | 看门的艾伦 | Shǒucūn Dùnbīng · Àilún | Cgzinsgt Grrkt | バンペイアレン | 守村盾兵 · 艾伦 | — |
| `npc-guard-marco` | 守村盾兵 · 马尔科 | Watchman Marco | 番兵マルコ | 파수꾼 마르코 | Veilleur Marco | 守村盾兵 · 马尔科 | 守村盾兵 · 马尔科 | Tunweard Marco | Tir Vakar Marco | 看门的马尔科 | Shǒucūn Dùnbīng · Mǎ'ěrkē | Cgzinsgt Sgxiu | バンペイマルコ | 守村盾兵 · 马尔科 | — |
| `npc-archer-lin` | 哨塔长弓手 · 琳 | Tower Archer Lin | 見張り台の射手リン | 탑의 궁수 린 | Lin, archère de la tour | 哨塔长弓手 · 琳 | 哨塔长弓手 · 琳 | Torbogere Lin | Tar Ilar Lin | 塔上射箭的琳 | Shàotǎ Chánggōngshǒu · Lín | Zuckx Gxinkx Rot | ミハリダイノイテリン | 哨塔长弓手 · 琳 | — |
| `npc-blacksmith-ulf` | 老铁匠 · 乌尔夫 | Blacksmith Ulf | 鍛冶師ウルフ | 대장장이 울프 | Ulf, le forgeron | 老铁匠 · 乌尔夫 | 老铁匠 · 乌尔夫 | Se Ealda Smiþ Ulf | Eren Kavar Ulf | 打铁的乌尔夫 | Lǎo Tiějiang · Wū'ěrfū | Hrgiqysozn Arl | カジシウルフ | 老铁匠 · 乌尔夫 | — |
| `npc-villager-mira` | 果干摊主 · 米拉 | Peddler Mira | 行商人ミラ | 행상인 미라 | Mira, la colporteuse | 果干摊主 · 米拉 | 果干摊主 · 米拉 | Ciepmann Mira | Tavar Mira | 卖果干的米拉 | Guǒgān Tānzhǔ · Mǐlā | Vkjjrkx Soxg | ギョウショウニンミラ | 果干摊主 · 米拉 | — |
| `npc-guard-kain` | 府前卫兵 · 凯因 | Plaza Guard Kain | 広場の衛兵カイン | 광장 경비 카인 | Kaïn, garde de la place | 府前卫兵 · 凯因 | 府前卫兵 · 凯因 | Heallweard Kain | Var Vakar Kain | 给管事的看门的凯因 | Fǔqián Wèibīng · Kǎiyīn | Vrgfg Magxj Qgot | ヒロバノエイヘイカイン | 府前卫兵 · 凯因 | — |
| `npc-bartender-bren` | 酒馆老板 · 布伦 | Innkeeper Bren | 酒場の主人ブレン | 선술집 주인 브렌 | Bren, l’aubergiste | 酒馆老板 · 布伦 | 酒馆老板 · 布伦 | Ealuhusweard Bren | Meranar Bren | 开酒馆的布伦 | Jiǔguǎn Lǎobǎn · Bùlún | Ottqkkvkx Hxkt | サカバノシュジンブレン | 酒馆老板 · 布伦 | — |
| `npc-hero-roland` | 先遣重剑士 · 罗兰 | Vanguard Greatsword Roland | 先遣隊の大剣士ローラン | 선봉대 대검사 롤랑 | Roland, bretteur de l’Avant-garde | 先遣重剑士 · 罗兰 | 先遣重剑士 · 罗兰 | Foreweardes Sweordfreca Roland | Voran Dalser Roland | 背大剑的罗兰 | Xiānqiǎn Zhòngjiànshì · Luólán | Bgtmagxj Mxkgzycuxj Xurgtj | センケンタイノダイケンシローラン | 先遣重剑士 · 罗兰 | — |
| `npc-hero-vena` | 宫廷法师 · 维娜 | Court Mage Vena | 宮廷魔術師ヴェナ | 궁정 마법사 베나 | Vena, mage de la cour | 宫廷法师 · 维娜 | 宫廷法师 · 维娜 | Hofgaldrigge Vena | Ravar Sanar Vena | 替国王使魔法的维娜 | Gōngtíng Fǎshī · Wéinà | Iuaxz Sgmk Bktg | キュウテイマジュツシヴェナ | 宫廷法师 · 维娜 | — |
| `npc-hero-toby` | 年轻游侠 · 托比 | Young Scout Toby | 若き斥候トビー | 어린 척후병 토비 | Toby, jeune éclaireur | 年轻游侠 · 托比 | 年轻游侠 · 托比 | Se Geonga Sporere Toby | Yen Velar Toby | 探路的托比 | Niánqīng Yóuxiá · Tuōbǐ | Euatm Yiuaz Zuhe | ワカキセッコウトビー | 年轻游侠 · 托比 | — |
| `npc-clerk-alden` | 府邸书记官 · 奥尔登 | Archon's Clerk Alden | 執政官の書記アルデン | 집정관 서기관 알든 | Alden, greffier de l’Archonte | 府邸书记官 · 奥尔登 | 府邸书记官 · 奥尔登 | Ealdormannes Bocere Alden | Taren Nimar Alden | 替管事的记事的奥尔登 | Fǔdǐ Shūjìguān · Ào'ěrdēng | Gxinut'y Irkxq Grjkt | シッセイカンノショキアルデン | 府邸书记官 · 奥尔登 | — |
| `npc-archon-valentin` | 西维北境执政官 · 瓦伦丁 | Northern Archon Valentin | 北境の執政官ヴァランタン | 북부 집정관 발렌틴 | Valentin, archonte du Nord | 西维北境执政官 · 瓦伦丁 | 西维北境执政官 · 瓦伦丁 | Norðealdormann Valentin | Nor Taren Valentin | 管北边的瓦伦丁 | Xīwéi Běijìng Zhízhèngguān · Wǎlúndīng | Tuxznkxt Gxinut Bgrktzot | ホッキョウノシッセイカンヴァランタン | 西维北境执政官 · 瓦伦丁 | — |
| `npc-broker-grayrat` | 暗渠黑市商 · 灰鼠 | Sewer Broker Grayrat | 暗渠の仲買人灰鼠 | 배수로 중개인 회색쥐 | Rat-Gris, courtier des égouts | 暗渠黑市商 · 灰鼠 | 暗渠黑市商 · 灰鼠 | Gangpyttes Ciepmann Grægræt | Suru Tavar Hesur | 在下水道做买卖的灰鼠 | Ànqú Hēishìshāng · Huīshǔ | Ykckx Hxuqkx Mxgexgz | アンキョノナカガイニンハイネズミ | 暗渠黑市商 · 灰鼠 | — |

## 3. Act Guardians & Hidden Bosses（守关者与首领）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `boss-dew-crown` | 露冠守卫 | Dew-Crown Guardian | 露冠の守護者 | 이슬관의 수호자 | Gardien de la Couronne de Rosée | 露冠守卫 | 露冠守卫 | Deawbeages Weard | Aur Kor Vakar | 戴露水帽的守门人 | Lùguān Shǒuwèi | Jkc-Ixuct Magxjogt | ロカンノシュゴシャ | 露冠守卫 | — |
| `boss-twin` | 双影守卫 | Twin-Shade Guardians | 双影の守護者 | 쌍영의 수호자 | Gardiens des Ombres Jumelles | 双影守卫 | 双影守卫 | Twegen Sceaduweardas | Du Nesh Vakari | 一左一右俩守门的 | Shuāngyǐng Shǒuwèi | Zcot-Yngjk Magxjogty | ソウエイノシュゴシャ | 双影守卫 | — |
| `boss-mirror` | 破镜守卫 | Mirror-Breaker Guardian | 砕鏡の守護者 | 깨진 거울의 수호자 | Gardien Brise-Miroir | 破镜守卫 | 破镜守卫 | Sceawerbreca | Mir Keshar | 举镜子的守门人 | Pòjìng Shǒuwèi | Soxxux-Hxkgqkx Magxjogt | サイキョウノシュゴシャ | 破镜守卫 | — |
| `boss-final` | 终末守卫 | Final-Bloom Guardian | 終花の守護者 | 종화의 수호자 | Gardien de l’Ultime Floraison | 终末守卫 | 终末守卫 | Endeblostmes Weard | Tel Lira Vakar | 最后一个守门人 | Zhōngmò Shǒuwèi | Lotgr-Hruus Magxjogt | シュウカノシュゴシャ | 终末守卫 | — |
| `boss-morga` | 烬渊铸主 · 莫尔加 | Forge Lord Morga | 熾淵の鋳主モルガ | 작열 심연의 주조군주 모르가 | Morga, Seigneur de la Forge | 烬渊铸主 · 莫尔加 | 烬渊铸主 · 莫尔加 | Smiþþan Hlaford Morga | Kavan Or Morga | 打铁的头儿莫尔加 | Jìnyuān Zhùzhǔ · Mò'ěrjiā | Luxmk Ruxj Suxmg | シエンノイヌシモルガ | 烬渊铸主 · 莫尔加 | `Morgan`, `Molga`, `Abyss Smith` |

## 4. Base Creatures（基础庭院生物）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `creature-moss` | 苔影 | Moss Shade | 苔影 | 이끼 그림자 | Ombre de Mousse | 苔影 | 苔影 | Meossceadu | Mus Nesh | 青苔小怪 | Táiyǐng | Suyy Yngjk | コケカゲ | 苔影 | — |
| `creature-moth` | 露蛾 | Dew Moth | 露蛾 | 이슬나방 | Phalène de Rosée | 露蛾 | 露蛾 | Deawmoððe | Aur Peli | 往脸上扑的大蛾子 | Lù'é | Jkc Suzn | ツユガ | 露蛾 | — |
| `creature-spitter` | 刺棘射手 | Thorn Spitter | 棘吐き | 가시뿜이 | Crache-Épines | 刺棘射手 | 刺棘射手 | Þornsceota | Tis Ilar | 吐刺的怪 | Cìjí Shèshǒu | Znuxt Yvozzkx | トゲハキ | 刺棘射手 | — |
| `creature-crusher` | 石壳重锤 | Stone-Shell Crusher | 石殻の砕き手 | 바위껍질 분쇄자 | Broyeur à Carapace de Pierre | 石壳重锤 | 石壳重锤 | Stanhydes Brecend | Dom Kar Keshar | 背石头抡锤的怪 | Shíké Zhòngchuí | Yzutk-Ynkrr Ixaynkx | イシガラノクダキテ | 石壳重锤 | — |
| `creature-stalker` | 影刃突袭者 | Shadowblade Stalker | 影刃の忍び | 그림자칼날 추적자 | Traqueur à Lame d’Ombre | 影刃突袭者 | 影刃突袭者 | Sceaduecges Spyriend | Nesh Sar Melar | 突然跑你背后捅一刀的 | Yǐngrèn Tūxízhě | Yngjuchrgjk Yzgrqkx | エイジンノシノビ | 影刃突袭者 | — |
| `creature-spore` | 爆裂孢囊 | Burst Spore | 爆ぜ胞子 | 폭발 포자 | Spore Explosive | 爆裂孢囊 | 爆裂孢囊 | Berstende Sædfæt | Bur Vini | 一挨近就炸的球 | Bàoliè Bāonáng | Haxyz Yvuxk | ハゼホウシ | 爆裂孢囊 | — |

## 5. Elites & Vanguard Units（精英与先遣单位）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `elite-thorn` | 荆棘甲 | Bramble Carapace | 茨殻 | 가시갑옷 | Carapace de Ronces | 荆棘甲 | 荆棘甲 | Bremelbyrne | Tis Kar | 背上有刺的怪 | Jīngjí Jiǎ | Hxgshrk Igxgvgik | イバラガラ | 荆棘甲 | — |
| `elite-gale` | 疾风 | Galeborn | 嵐生まれ | 돌풍의 자식 | Né de la Bourrasque | 疾风 | 疾风 | Stormboren | Veyon | 跑得快的怪 | Jífēng | Mgrkhuxt | アラシウマレ | 疾风 | — |
| `elite-warden` | 护光体 | Light Warden | 光の番人 | 빛의 파수꾼 | Sentinelle de Lumière | 护光体 | 护光体 | Leohtweard | Al Vakar | 替同伴挡刀的怪 | Hùguāngtǐ | Romnz Cgxjkt | ヒカリノバンニン | 护光体 | — |
| `elite-venom` | 腐露者 | Blight-Dew | 蝕みの露 | 독이슬 | Rosée du Fléau | 腐露者 | 腐露者 | Attordeaw | Zar Aur | 流毒水的怪 | Fǔlùzhě | Hromnz-Jkc | ムシバミノツユ | 腐露者 | — |
| `elite-mirage` | 幻影者 | Mirage Weaver | 幻影の織り手 | 환영 직조자 | Tisseur de Mirages | 幻影者 | 幻影者 | Gedwimores Webba | Nemi Selar | 变个假的来蒙你的怪 | Huànyǐngzhě | Soxgmk Ckgbkx | ゲンエイノオリテ | 幻影者 | — |
| `elite-thunder` | 疾雷影刺 | Stormflash Assassin | 疾雷の刺客 | 질뢰 암살자 | Assassin de l’Éclair | 疾雷影刺 | 疾雷影刺 | Þunorslaga | Tur Neskar | 拔刀带闪电的 | Jíléi Yǐngcì | Yzuxslrgyn Gyygyyot | シツライノシカク | 疾雷影刺 | — |
| `elite-lotus` | 红莲魔弓 | Crimson-Lotus Archer | 紅蓮の射手 | 홍련 궁수 | Archer au Lotus Écarlate | 红莲魔弓 | 红莲魔弓 | Readre Sælilies Bogere | Rusa Lira Ilar | 一回射三支火箭的 | Hónglián Mógōng | Ixosyut-Ruzay Gxinkx | グレンノイテ | 红莲魔弓 | — |
| `elite-knight` | 魔剑骑士 | Runeblade Knight | 符刃の騎士 | 룬칼날 기사 | Chevalier à Lame Runique | 魔剑骑士 | 魔剑骑士 | Runsweordes Ridda | San Sar Dar | 拿黑剑捆人的 | Mójiàn Qíshì | Xatkhrgjk Qtomnz | フジンノキシ | 魔剑骑士 | — |
| `elite-elf-shield` | 银壁盾士 | Silverwall Shieldbearer | 銀壁の盾兵 | 은벽 방패병 | Porte-Bouclier du Rempart d’Argent | 银壁盾士 | 银壁盾士 | Seolforwealles Scyldfreca | Sil Dom Kalar | 顶锅盖的 | Yínbì Dùnshì | Yorbkxcgrr Ynokrjhkgxkx | ギンペキノタテヘイ | 银壁盾士 | — |
| `elite-elf-archer` | 精灵箭手 | Elven Marksman | エルフの精鋭射手 | 엘프 명사수 | Tireur d’Élite Elfe | 精灵箭手 | 精灵箭手 | Ylfa Scytta | Eli Ilar | 躲后头放箭的 | Jīnglíng Jiànshǒu | Krbkt Sgxqysgt | エルフノセイエイイテ | 精灵箭手 | — |
| `elite-elf-chanter` | 星辉咏使 | Starlight Chanter | 星光の詠唱士 | 별빛 영창사 | Chantre de la Lumière Stellaire | 星辉咏使 | 星辉咏使 | Steorranleohtes Sangere | Selal Lorar | 吊半空唱堂会的 | Xīnghuī Yǒngshǐ | Yzgxromnz Ingtzkx | セイコウノエイショウシ | 星辉咏使 | — |
| `elite-elf-blade` | 精灵魔剑士 | Elven Spellblade | エルフの魔剣士 | 엘프 마검사 | Lame-Sort Elfe | 精灵魔剑士 | 精灵魔剑士 | Ylfa Galdorsweord | Eli Sansar | 拿剑耍火的班主 | Jīnglíng Mójiànshì | Krbkt Yvkrrhrgjk | エルフノマケンシ | 精灵魔剑士 | — |
| `elite-rift-sword` | 暗渊剑士 · 维尔 | Rift Swordsman Veil | 裂け目の剣士ヴェイル | 균열의 검객 베일 | Veil, Bretteur de la Faille | 暗渊剑士 · 维尔 | 暗渊剑士 · 维尔 | Sceardsweordes Freca Veil | Kelun Sarar Veil | 使剑的维尔 | Ànyuān Jiànshì · Wéi'ěr | Xolz Ycuxjysgt Bkor | サケメノケンシヴェイル | 暗渊剑士 · 维尔 | — |
| `elite-rift-saber` | 暗蚀刀客 · 鸦影 | Eclipse Saber Crowshade | 蝕刃の鴉影 | 일식도 까마귀 그림자 | Ombre-Corbeau au Sabre d’Éclipse | 暗蚀刀客 · 鸦影 | 暗蚀刀客 · 鸦影 | Þysterecges Hrefnsceadu | Um Sar Konnesh | 使刀的鸦影 | Ànshí Dāokè · Yāyǐng | Kirovyk Yghkx Ixucyngjk | ショクジンノアエイ | 暗蚀刀客 · 鸦影 | — |
| `elite-rift-witch` | 裂隙魔女 · 莎慕 | Rift Witch Shamu | 裂け目の魔女シャム | 균열의 마녀 샤무 | Shamu, Sorcière de la Faille | 裂隙魔女 · 莎慕 | 裂隙魔女 · 莎慕 | Sceardwicce Shamu | Kelun Sanar Shamu | 爱炸东西的莎慕 | Lièxì Mónǚ · Shāmù | Xolz Cozin Yngsa | サケメノマジョシャム | 裂隙魔女 · 莎慕 | — |
| `elite-frost-warden` | 霜眠晶卫 | Frost-Slumber Warden | 霜眠の番人 | 서리잠 파수꾼 | Sentinelle du Sommeil Gelé | 霜眠晶卫 | 霜眠晶卫 | Forstslæpes Weard | Isoma Vakar | 打你两下就冻住你的 | Shuāngmián Jīngwèi | Lxuyz-Yrashkx Cgxjkt | ソウミンノバンニン | 霜眠晶卫 | — |
| `elite-chime-sylph` | 鸣风铃羽 | Chime Sylph | 風鈴のシルフ | 풍경 실프 | Sylphe des Carillons | 鸣风铃羽 | 鸣风铃羽 | Windbellgæst | Vesil Feli | 飞天上摇铃铛的 | Míngfēng Língyǔ | Inosk Yervn | フウリンノシルフ | 鸣风铃羽 | — |
| `elite-prism-weaver` | 折镜织光使 | Prism Weaver | プリズムの織り手 | 프리즘 직조자 | Tisseur de Prismes | 折镜织光使 | 折镜织光使 | Leohtwebba | Kiral Selar | 拿俩镜子晃你眼的 | Zhéjìng Zhīguāngshǐ | Vxoys Ckgbkx | プリズムノオリテ | 折镜织光使 | — |
| `elite-abyss-halberdier` | 渊铁戟兵 | Abyss-Iron Halberdier | 淵鉄の斧槍兵 | 심연철 미늘창병 | Hallebardier du Fer Abyssal | 渊铁戟兵 | 渊铁戟兵 | Grundisenes Garberend | Gorin Tular | 拿长杆刀戳人的兵 | Yuāntiě Jǐbīng | Gheyy-Oxut Ngrhkxjokx | エンテツノフソウヘイ | 渊铁戟兵 | — |
| `elite-abyss-imp` | 裂隙灯翼魔 | Rift Lantern Imp | 裂け目の灯小鬼 | 균열 등불 임프 | Diablotin Porte-Lanterne de la Faille | 裂隙灯翼魔 | 裂隙灯翼魔 | Sceardleohtes Deofol | Kelun Lanur | 提灯扔火球的小飞怪 | Lièxì Dēngyìmó | Xolz Rgtzkxt Osv | サケメノアカリコオニ | 裂隙灯翼魔 | — |
| `elite-abyss-arbalest` | 窃光弩手 | Light-Thief Arbalest | 光盗みの弩兵 | 빛도둑 쇠뇌병 | Arbalétrier Voleur de Lumière | 窃光弩手 | 窃光弩手 | Leohtþeofes Hornboga | Alsir Krilar | 躲老远放冷箭的 | Qièguāng Nǔshǒu | Romnz-Znokl Gxhgrkyz | ヒカリヌスミノドヘイ | 窃光弩手 | — |
| `elite-abyss-brute` | 铸渊链锤重铠 | Foundry Flail Juggernaut | 鋳造殿の鉄鎚巨兵 | 주조전 도리깨 거한 | Colosse au Fléau de la Fonderie | 铸渊链锤重铠 | 铸渊链锤重铠 | Smiþþan Racentanfreca | Kavan Mor Kar | 抡链子锤的大个子 | Zhùyuān Liànchuí Zhòngkǎi | Luatjxe Lrgor Pammkxtgaz | チュウゾウデンノテッツイキョヘイ | 铸渊链锤重铠 | — |
| `elite-abyss-forgemaster` | 窃光铸司 | Light-Thief Forgemaster | 光盗みの鋳匠 | 빛도둑 주조장 | Maître de Forge Voleur de Lumière | 窃光铸司 | 窃光铸司 | Leohtþeofes Heahsmiþ | Alsir Kavor | 立黑灯偷光的铁匠 | Qièguāng Zhùsī | Romnz-Znokl Luxmksgyzkx | ヒカリヌスミノチュウショウ | 窃光铸司 | — |

## 6. Core Mechanics & Resources（核心机制与资源）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `light-energy` | 光能 | Light Energy | 光力 | 광력 | Énergie lumineuse | 光能 | 光能 | Leohtmægen | Alver | 光 | Guāngnéng | Romnz Ktkxme | コウリョク | 光能 | `Mana`, `MP`, `Magic Power` |
| `glass-beads` | 玻璃珠 | Glass Beads | 硝子珠 | 유리구슬 | Perles de verre | 玻璃珠 | 玻璃珠 | Glæsgrotan | Kirini | 玻璃珠 | Bōlizhū | Mrgyy Hkgjy | ガラスダマ | 玻璃珠 | `Marbles`, `Crystal Balls` |
| `bead-coins` | 珠币 | Bead Coins | 珠貨 | 구슬 화폐 | Perles-monnaie | 珠币 | 珠币 | Grotscillingas | Kiri | 珠子钱 | Zhūbì | Hkgj Iuoty | シュカ | 珠币 | `Glass Money`, `Pearl Coins`, `Gold Coins` |
| `dew-shield` | 晨露护盾 | Dew Shield | 露の盾 | 이슬 방패 | Bouclier de rosée | 晨露护盾 | 晨露护盾 | Deawscyld | Aur Kal | 替你挨一下的水盾 | Chénlù Hùdùn | Jkc Ynokrj | ツユノタテ | 晨露护盾 | — |
| `parry` | 招架 | Parry | パリィ | 받아치기 | Parade | 招架 | 招架 | Wiðsteall | Kes | 挡一下 | Zhāojià | Vgxxe | パリィ | 招架 | — |
| `riposte` | 反击势能 | Riposte | 反撃 | 반격 | Riposte | 反击势能 | 反击势能 | Andslege | Rikes | 还手的劲 | Fǎnjī Shìnéng | Xovuyzk | ハンゲキ | 反击势能 | — |
| `vine-bind` | 藤蔓束缚 | Vine Bind | 蔓縛り | 덩굴 속박 | Entrave de lianes | 藤蔓束缚 | 藤蔓束缚 | Winbogbænd | Leth Sen | 拿藤捆人 | Téngwàn Shùfù | Botk Hotj | ツルシバリ | 藤蔓束缚 | `Grass Trap`, `Vine Lock` |
| `dew-blessing` | 晨露祝福 | Dewlight Blessing | 朝露の祝福 | 이슬빛 축복 | Bénédiction de Rosée | 晨露祝福 | 晨露祝福 | Deawleohtes Bletsung | Aural Eni | 白给的好处 | Chénlù Zhùfú | Jkcromnz Hrkyyotm | アサツユノシュクフク | 晨露祝福 | — |
| `synergy-resonance` | 共鸣羁绊 | Resonance Synergy | 共鳴 | 공명 | Résonance | 共鸣羁绊 | 共鸣羁绊 | Samsweg | Losen | 凑齐俩再送一样 | Gòngmíng Jībàn | Xkyutgtik Yetkxme | キョウメイ | 共鸣羁绊 | — |
| `wind-seal` | 风语玻璃签 | Wind-Whisper Seal | 風語の印 | 바람결 인장 | Sceau du Murmure du Vent | 风语玻璃签 | 风语玻璃签 | Windrune Glæstacen | Vena Kir Nim | 风铃玻璃片 | Fēngyǔ Bōli Qiān | Cotj-Cnoyvkx Ykgr | フウゴノシルシ | 风语玻璃签 | — |
| `dew-prism` | 晨露棱镜 | Dewlight Prism | 朝露のプリズム | 이슬빛 프리즘 | Prisme de Rosée | 晨露棱镜 | 晨露棱镜 | Deawleohtes Þriecge Glæs | Aural Kiral | 玻璃灯 | Chénlù Léngjìng | Jkcromnz Vxoys | アサツユノプリズム | 晨露棱镜 | — |

## 7. Blade Arts & Skills（剑舞与战技）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `skill-branch` | 折光穿枝 | Refracting Bough | 折光の枝渡り | 굴절 가지베기 | Branche Réfractée | 折光穿枝 | 折光穿枝 | Leohtbiegende Boh | Alvir Talin | 往前冲着刺 | Zhéguāng Chuānzhī | Xklxgizotm Huamn | セッコウノエダワタリ | 折光穿枝 | — |
| `skill-rise` | 藤芽升锋 | Rising Tendril | 芽吹きの昇刃 | 덩굴 새싹 올려베기 | Vrille Ascendante | 藤芽升锋 | 藤芽升锋 | Upstigende Winbog | Alta Leth | 往上挑 | Téngyá Shēngfēng | Xoyotm Zktjxor | メブキノショウジン | 藤芽升锋 | — |
| `skill-bloom` | 露华回旋 | Dewbloom Whirl | 露花の旋舞 | 이슬꽃 회오리 | Tourbillon de Rosée Fleurie | 露华回旋 | 露华回旋 | Deawblostmes Hwyrft | Aur Lira Vol | 空中转三圈 | Lùhuá Huíxuán | Jkchruus Cnoxr | ロカノセンブ | 露华回旋 | — |

## 8. Dewlight Blessings（12 项晨露祝福）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `boon-wind-feather` | 风羽轻身 | Windfeather Grace | 風羽の身軽さ | 바람깃의 가호 | Grâce de la Plume du Vent | 风羽轻身 | 风羽轻身 | Windfeðer | Ve Fel | 冲得勤，跳得高 | Fēngyǔ Qīngshēn | Cotjlkgznkx Mxgik | フウウノミガルサ | 风羽轻身 | — |
| `boon-mirror-riposte` | 霜镜反刃 | Frostmirror Riposte | 霜鏡の返し刃 | 서리거울 반격 | Riposte du Miroir de Givre | 霜镜反刃 | 霜镜反刃 | Forstsceaweres Andslege | Ismir Rikes | 挡完再砍更疼 | Shuāngjìng Fǎnrèn | Lxuyzsoxxux Xovuyzk | ソウキョウノカエシバ | 霜镜反刃 | — |
| `boon-light-dance` | 嗜光剑舞 | Light-Thirst Waltz | 光喰いの剣舞 | 빛갈증 검무 | Valse Assoiffée de Lumière | 嗜光剑舞 | 嗜光剑舞 | Leohtþurstes Sweordplega | Alnar Sarai | 出招少花光 | Shìguāng Jiànwǔ | Romnz-Znoxyz Cgrzf | ヒカリグイノケンブ | 嗜光剑舞 | — |
| `boon-streak-frenzy` | 连斩狂潮 | Crescendo Flurry | 連斬の狂潮 | 연쇄 참격의 광풍 | Rafale Crescendo | 连斩狂潮 | 连斩狂潮 | Slegeyð | Dalsu | 越砍跑得越快 | Liánzhǎn Kuángcháo | Ixkyiktju Lraxxe | レンザンノキョウチョウ | 连斩狂潮 | — |
| `boon-dew-vitality` | 凝露回春 | Dewdrop Vitality | 凝露の回生 | 응결 이슬의 소생 | Vitalité de la Goutte de Rosée | 凝露回春 | 凝露回春 | Deawdropa Feorh | Auri Via | 多一颗心 | Nínglù Huíchūn | Jkcjxuv Bozgroze | ギョウロノカイセイ | 凝露回春 | — |
| `boon-heavy-cleave` | 重锋裂地 | Earth-Sundering Cleave | 大地を裂く重刃 | 대지를 가르는 중참 | Fente Brise-Terre | 重锋裂地 | 重锋裂地 | Eorðsplit | Tal Kesh | 重砍能震地 | Zhòngfēng Lièdì | Kgxzn-Yatjkxotm Irkgbk | ダイチヲサクジュウジン | 重锋裂地 | — |
| `boon-vine-siphon` | 藤影汲能 | Vineshade Siphon | 蔓影の吸光 | 덩굴 그림자의 흡수 | Siphon des Lianes d’Ombre | 藤影汲能 | 藤影汲能 | Sceaduboges Suce | Nesh Leth Sov | 捆了再打能回光 | Téngyǐng Jínéng | Botkyngjk Yovnut | ツルカゲノキュウコウ | 藤影汲能 | — |
| `boon-prism-echo` | 碎光共鸣 | Shattered-Light Echo | 砕光のこだま | 부서진 빛의 메아리 | Écho de Lumière Brisée | 碎光共鸣 | 碎光共鸣 | Brocnes Leohtes Geþun | Kesh Al Rilo | 冲完炸一下 | Suìguāng Gòngmíng | Yngzzkxkj-Romnz Kinu | サイコウノコダマ | 碎光共鸣 | — |
| `boon-flash-step` | 瞬影再临 | Flashstep Return | 閃歩再来 | 섬광걸음의 귀환 | Retour de l’Éclair | 瞬影再临 | 瞬影再临 | Sceadufotes Edcyme | Neshta Riva | 刚冲完还能冲 | Shùnyǐng Zàilín | Lrgynyzkv Xkzaxt | センポサイライ | 瞬影再临 | — |
| `boon-bullet-reflect` | 流光折返 | Radiant Deflection | 流光の返し | 흐르는 빛의 반사 | Déviation Radieuse | 流光折返 | 流光折返 | Leohtes Edhwyrft | Al Rivol | 把飞来的打回去 | Liúguāng Zhéfǎn | Xgjogtz Jklrkizout | リュウコウノカエシ | 流光折返 | — |
| `boon-spore-chain` | 花爆连锁 | Blossom Chain | 花爆の連鎖 | 꽃폭발 연쇄 | Chaîne Florale | 花爆连锁 | 花爆连锁 | Blostmabænd | Lira Sen | 一朵炸完接着炸 | Huābào Liánsuǒ | Hruyyus Ingot | カバクノレンサ | 花爆连锁 | — |
| `boon-aerial-grace` | 凌风剑意 | Skyborne Edge | 翔風の刃 | 하늘바람의 칼날 | Lame des Hauts Vents | 凌风剑意 | 凌风剑意 | Lyftecg | Sari Sar | 跳起来砍得更疼 | Língfēng Jiànyì | Yqehuxtk Kjmk | ショウフウノヤイバ | 凌风剑意 | — |

## 9. Resonance Synergies（6 组共鸣羁绊）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `synergy-mirror-volley` | 千镜回响 | Thousand-Mirror Volley | 千鏡の響き | 천경의 메아리 | Salve des Mille Miroirs | 千镜回响 | 千镜回响 | Þusend Sceawera Scursceot | Mira Mir Ilsu | 挡完飞出两根针 | Qiānjìng Huíxiǎng | Znuaygtj-Soxxux Burrke | センキョウノヒビキ | 千镜回响 | — |
| `synergy-sky-dancer` | 青空舞者 | Azure Sky Dancer | 蒼空の舞い手 | 창공의 무희 | Danseur du Ciel d’Azur | 青空舞者 | 青空舞者 | Hæwenheofones Hoppestre | Zai Sari Raiar | 能跳三下 | Qīngkōng Wǔzhě | Gfaxk Yqe Jgtikx | ソウクウノマイテ | 青空舞者 | — |
| `synergy-petal-storm` | 绯花风暴 | Crimson Petal Storm | 緋花の嵐 | 진홍 꽃잎 폭풍 | Tempête de Pétales Écarlates | 绯花风暴 | 绯花风暴 | Read Blostmstorm | Rus Lira Vey | 一大片花跟着炸 | Fēihuā Fēngbào | Ixosyut Vkzgr Yzuxs | ヒカノアラシ | 绯花风暴 | — |
| `synergy-root-quake` | 根脉震颤 | Root-Vein Tremor | 根脈の震え | 뿌리맥 진동 | Tremblement des Racines | 根脉震颤 | 根脉震颤 | Wyrtrumena Bifung | Nur Dur | 捆人也能捆出伤来 | Gēnmài Zhènchàn | Xuuz-Bkot Zxksux | コンミャクノフルエ | 根脉震颤 | — |
| `synergy-eternal-dew` | 晨露永泉 | Eternal Dewspring | 朝露の永泉 | 이슬빛 영원의 샘 | Source Éternelle de Rosée | 晨露永泉 | 晨露永泉 | Ece Deawwylm | Eva Aur Rina | 心满了多给个盾 | Chénlù Yǒngquán | Kzkxtgr Jkcyvxotm | アサツユノエイセン | 晨露永泉 | — |
| `synergy-blink-waltz` | 瞬步剑影 | Blinkstep Waltz | 瞬歩の円舞 | 순간걸음 왈츠 | Valse du Pas Éclair | 瞬步剑影 | 瞬步剑影 | Sceadufotes Sweordplega | Neshta Sarai | 冲完出招打对折 | Shùnbù Jiànyǐng | Hrotqyzkv Cgrzf | シュンポノエンブ | 瞬步剑影 | — |

## 10. Key Relics（关键信物）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `relic-moon-mirror` | 月之镜 | Moon Mirror | 月の鏡 | 달의 거울 | Miroir de Lune | 月之镜 | 月之镜 | Monansceawere | Lun Mir | 月亮镜 | Yuè zhī Jìng | Suut Soxxux | ツキノカガミ | 月之镜 | `Lunar Glass`, `Mirror of Moon` |
| `relic-outland-seal` | 极渊锻印 | Abyssal Forge Seal | 極淵の鋳印 | 극연의 주조 인장 | Sceau de la Forge Abyssale | 极渊锻印 | 极渊锻印 | Grundsmiþþan Insegel | Gor Kava Nim | 打铁房的印 | Jíyuān Duànyìn | Gheyygr Luxmk Ykgr | キョクエンノチュウイン | 极渊锻印 | — |
| `relic-sivi-star-signet` | 西维北境星徽 | Sivi Star Signet | シーヴィの星章 | 시비 별 인장 | Insigne Stellaire de Sivi | 西维北境星徽 | 西维北境星徽 | Sivi Steorran Insegel | Sivi Sel Nim | 西维北边的星星奖章 | Xīwéi Běijìng Xīnghuī | Yobo Yzgx Yomtkz | シーヴィノセイショウ | 西维北境星徽 | — |
| `relic-assassin-shard` | 无名暗契残片 | Nameless Pact Shard | 無名の契約片 | 이름 없는 계약 조각 | Fragment du Pacte Sans Nom | 无名暗契残片 | 无名暗契残片 | Namleasre Treowe Sceard | Noma Vel Sher | 没写名字的半张字条 | Wúmíng Ànqì Cánpiàn | Tgskrkyy Vgiz Yngxj | ムメイノケイヤクヘン | 无名暗契残片 | — |

## 11. Town Shop Items & Loot（晨雾驿镇货品与器物）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `item-whetstone-oil` | 西维磨剑油 | Sivi Whetstone Oil | シーヴィの砥石油 | 시비 숫돌 기름 | Huile d’Affûtage de Sivi | 西维磨剑油 | 西维磨剑油 | Sivi Hwetstanes Ele | Sivi Sar Zil | 磨剑的油 | Xīwéi Mójiànyóu | Yobo Cnkzyzutk Uor | シーヴィノトイシアブラ | 西维磨剑油 | — |
| `item-iron-grate-crowbar` | 锻钢撬锁铁梃 | Forged Iron Crowbar | 鍛鉄のバール | 단조 쇠지렛대 | Pied-de-biche en Fer Forgé | 锻钢撬锁铁梃 | 锻钢撬锁铁梃 | Gesmiþod Isenlefer | Kava Rin Bel | 撬锁的铁棍 | Duàngāng Qiàosuǒ Tiětǐng | Luxmkj Oxut Ixuchgx | タンテツノバール | 锻钢撬锁铁梃 | — |
| `item-sivi-pommel` | 蓝银剑首配重 | Blue-Silver Pommel | 青銀の柄頭 | 청은 검자루 추 | Pommeau lesté de Bleusargent | 蓝银剑首配重 | 蓝银剑首配重 | Hæwenseolfres Sweordcnæpp | Zai Sil Sar Pon | 装在剑把上的小铁块 | Lányín Jiànshǒu Pèizhòng | Hrak-Yorbkx Vusskr | セイギンノツカガシラ | 蓝银剑首配重 | — |
| `item-forge-temper` | 北境精钢炉火淬剑 | Northern Forge Tempering | 北境の焼き入れ | 북부 대장간 담금질 | Trempe de la Forge du Nord | 北境精钢炉火淬剑 | 北境精钢炉火淬剑 | Norðsmiþþan Heardung | Nor Kava Karun | 把剑再烧一遍 | Běijìng Jīnggāng Lúhuǒ Cuìjiàn | Tuxznkxt Luxmk Zksvkxotm | ホッキョウノヤキイレ | 北境精钢炉火淬剑 | — |
| `item-boon-fuse` | 露灵祝福引信 | Dew-Spirit Boon Fuse | 露精の祝福導火線 | 이슬 정령의 축복 심지 | Mèche de Bénédiction de l’Esprit de Rosée | 露灵祝福引信 | 露灵祝福引信 | Deawgæstes Bletsungþræd | Aur Eni Sin | 专帮你凑对的引线 | Lùlíng Zhùfú Yǐnxìn | Jkc-Yvoxoz Huut Layk | ロセイノシュクフクドウカセン | 露灵祝福引信 | — |
| `item-dye-crimson` | 红枫绯披风 · 琥珀剑光染剂 | Crimson Maple Cloak & Amber Edge Dye | 紅楓の外套と琥珀刃の染料 | 붉은 단풍 망토·호박빛 칼날 염료 | Cape d’Érable Écarlate et Teinture d’Ambre | 红枫绯披风 · 琥珀剑光染剂 | 红枫绯披风 · 琥珀剑光染剂 | Read Mapulmentel ond Glærecges Deag | Rus Mava Pel e An Sar Tiva | 把披风和剑光染红的药水 | Hóngfēng Fēi Pīfēng · Hǔpò Jiànguāng Rǎnjì | Ixosyut Sgvrk Irugq & Gshkx Kjmk Jek | ベニカエデノガイトウトコハクバノセンリョウ | 红枫绯披风 · 琥珀剑光染剂 | — |
| `item-dye-sivi` | 西维蓝银披风 · 霜青剑光染剂 | Sivi Blue-Silver Cloak & Frost Edge Dye | シーヴィの青銀外套と霜刃の染料 | 시비 청은 망토·서리 칼날 염료 | Teinture Cape de Bleusargent et Lame de Givre | 西维蓝银披风 · 霜青剑光染剂 | 西维蓝银披风 · 霜青剑光染剂 | Sivi Hæwenseolfres Mentel ond Forstecges Deag | Sivi Zaisil Pel e Is Sar Tiva | 把披风和剑光染蓝银色的药水 | Xīwéi Lányín Pīfēng · Shuāngqīng Jiànguāng Rǎnjì | Yobo Hrak-Yorbkx Irugq & Lxuyz Kjmk Jek | シーヴィノセイギンガイトウトソウジンノセンリョウ | 西维蓝银披风 · 霜青剑光染剂 | — |
| `item-dye-default` | 晨露清泉洗染布 | Dewspring Cleansing Cloth | 露泉の浄め布 | 이슬샘 정화 천 | Étoffe Purifiante de la Source de Rosée | 晨露清泉洗染布 | 晨露清泉洗染布 | Deawwyllan Þwealle | Aur Rina Neli | 一擦就变回原样的布 | Chénlù Qīngquán Xǐrǎnbù | Jkcyvxotm Irkgtyotm Iruzn | ロセンノキヨメヌノ | 晨露清泉洗染布 | — |
| `item-mist-ale` | 晨雾麦芽蜜酒 | Morning Mist Honey Ale | 朝霧の蜂蜜エール | 아침안개 꿀 에일 | Bière au Miel de Brume-Aube | 晨雾麦芽蜜酒 | 晨雾麦芽蜜酒 | Morgenmistes Hunigealu | Aseva Meli Mer | 甜麦酒 | Chénwù Màiyá Mìjiǔ | Suxtotm Soyz Nutke Grk | アサギリノハチミツエール | 晨雾麦芽蜜酒 | — |
| `item-black-stout` | 北境烈性黑麦啤 | Northern Dark Rye Stout | 北境の黒麦スタウト | 북부 흑호밀 스타우트 | Stout de Seigle Noir du Nord | 北境烈性黑麦啤 | 北境烈性黑麦啤 | Norðlandes Sweart Rygeealu | Nor Um Rima Mer | 劲儿很大的黑啤酒 | Běijìng Lièxìng Hēimài Pí | Tuxznkxt Jgxq Xek Yzuaz | ホッキョウノクロムギスタウト | 北境烈性黑麦啤 | — |
| `item-traveler-stew` | 山麓炖肉浓汤 | Foothill Venison Stew | 山麓の鹿肉煮込み | 산기슭 사슴고기 스튜 | Ragoût de Venaison du Piémont | 山麓炖肉浓汤 | 山麓炖肉浓汤 | Beorgfotes Huntenaflæscbroþ | Bar Nara Muru | 山下的炖肉汤 | Shānlù Dùnròu Nóngtāng | Luuznorr Bktoyut Yzkc | サンロクノシカニクニコミ | 山麓炖肉浓汤 | — |
| `item-ale-flask` | 外带麦酒暖身皮壶 | Traveler's Warm Ale Flask | 旅人の温エール壺 | 여행자의 따뜻한 에일 병 | Flasque de Bière Chaude du Voyageur | 外带麦酒暖身皮壶 | 外带麦酒暖身皮壶 | Wegferendes Wearm Ealuflaxe | Ranar Ves Mer Ponu | 能带走的一壶酒 | Wàidài Màijiǔ Nuǎnshēn Píhú | Zxgbkrkx'y Cgxs Grk Lrgyq | タビビトノアッタカエールツボ | 外带麦酒暖身皮壶 | — |
| `item-inn-key` | 二楼客栈备用铜钥 | Upper Inn Spare Brass Key | 二階の宿の真鍮の合鍵 | 이층 객실 예비 황동 열쇠 | Double de la Clé de l’Auberge Haute | 二楼客栈备用铜钥 | 二楼客栈备用铜钥 | Upflore Huses Æren Cæg | Alta Soran Orin Ki | 楼上客房的备用钥匙 | Èrlóu Kèzhàn Bèiyòng Tóngyào | Avvkx Ott Yvgxk Hxgyy Qke | ニカイノヤドノシンチュウノアイカギ | 二楼客栈备用铜钥 | — |
| `item-star-tincture` | 维娜 · 星咏回响魔药 | Vena's Star-Echo Tincture | ヴェナの星響薬 | 베나의 별메아리 영약 | Teinture d’Écho Stellaire de Vena | 维娜 · 星咏回响魔药 | 维娜 · 星咏回响魔药 | Venan Steorranswegdrenc | Vena Sel Rilo Mera | 维娜的药水 | Wéinà · Xīngyǒng Huíxiǎng Móyào | Bktg'y Yzgx-Kinu Zotizaxk | ヴェナノセイキョウヤク | 维娜 · 星咏回响魔药 | — |
| `item-arcane-lens-polish` | 折光星尘擦镜粉 | Stardust Lens Polish | 星屑のレンズ磨き | 별가루 렌즈 연마제 | Pâte à Polir aux Poussières d’Étoile | 折光星尘擦镜粉 | 折光星尘擦镜粉 | Steorrandustes Scyring | Sel Mil Nelu | 擦镜子的粉 | Zhéguāng Xīngchén Cājìngfěn | Yzgxjayz Rkty Vuroyn | ホシクズノレンズミガキ | 折光星尘擦镜粉 | — |
| `item-smuggled-crystal` | 走私云晶微粒瓶 | Smuggled Cloud-Crystal Phial | 密輸の雲晶瓶 | 밀수 구름 수정 약병 | Fiole de Cristal-Nuage de Contrebande | 走私云晶微粒瓶 | 走私云晶微粒瓶 | Bestolen Wolcenstanes Flaxe | Ser Surkir Ponu | 偷运来的一小瓶亮粉 | Zǒusī Yúnjīng Wēilìpíng | Ysammrkj Iruaj-Ixeyzgr Vnogr | ミツユノウンショウビン | 走私云晶微粒瓶 | — |
| `item-shadow-lockpick` | 暗渠细丝万能匙 | Sewer Filigree Skeleton Key | 暗渠の透かし万能鍵 | 배수로 세공 만능 열쇠 | Passe-partout Filigrané des Égouts | 暗渠细丝万能匙 | 暗渠细丝万能匙 | Gangpyttes Þrædcæg | Suru Sin Ki | 细铁丝做的万能钥匙 | Ànqú Xìsī Wànnéngshi | Ykckx Loromxkk Yqkrkzut Qke | アンキョノスカシバンノウカギ | 暗渠细丝万能匙 | — |
| `item-smuggler-pass` | 灰鼠黑市暗印 | Grayrat's Black-Market Signet | 灰鼠の闇市印章 | 회색쥐 암시장 인장 | Sceau du Marché Noir de Rat-Gris | 灰鼠黑市暗印 | 灰鼠黑市暗印 | Grægrætes Deagol Insegel | Hesur Um Tav Nim | 灰鼠认熟客的戳 | Huīshǔ Hēishì Ànyìn | Mxgexgz'y Hrgiq-Sgxqkz Yomtkz | ハイネズミノヤミイチインショウ | 灰鼠黑市暗印 | — |
| `loot-royal-silverware` | 西维王室镀银茶器匣 | Sivi Royal Silver Tea Set | シーヴィ王室の銀茶器 | 시비 왕실 은제 다기 | Service à Thé Royal en Argent de Sivi | 西维王室镀银茶器匣 | 西维王室镀银茶器匣 | Sivi Cynecuppe of Seolfre | Sivi Ra Sil Tenu | 国王家装银茶具的盒子 | Xīwéi Wángshì Dùyín Cháqìxiá | Yobo Xuegr Yorbkx Zkg Ykz | シーヴィオウシツノギンチャキ | 西维王室镀银茶器匣 | — |

## 12. Town Intelligence Documents（镇内密报）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `intel-manor-tariff` | 《北境封山关税暗账》 | Northern Seal Tariff Ledger | 北境封山の関税裏帳簿 | 북부 산길 봉쇄 관세 장부 | Registre secret des péages du Nord | 《北境封山关税暗账》 | 《北境封山关税暗账》 | Norðmearce Deagol Tollboc | Nor Kel Tin Nem | 《封山以后偷偷收了多少钱》 | «Běijìng Fēngshān Guānshuì Ànzhàng» | Tuxznkxt Ykgr Zgxoll Rkjmkx | ホッキョウフザンノカンゼイウラチョウボ | 《北境封山关税暗账》 | — |
| `intel-vanguard-route` | 《西维先遣三人行动密笺》 | Sivi Vanguard Route Dispatch | シーヴィ先遣隊の経路密報 | 시비 선봉대 경로 기밀 | Dépêche d’Itinéraire de l’Avant-garde de Sivi | 《西维先遣三人行动密笺》 | 《西维先遣三人行动密笺》 | Sivi Foreweardes Deagol Gewrit | Sivi Voran Ran Nimel | 《西维那三个人往哪儿走》 | «Xīwéi Xiānqiǎn Sān Rén Xíngdòng Mìjiān» | Yobo Bgtmagxj Xuazk Joyvgzin | シーヴィセンケンタイノケイロミッポウ | 《西维先遣三人行动密笺》 | — |
| `intel-carriage-whisper` | 《王室双马车驾隔空秘闻》 | Royal Carriage Overheard Secret | 王室馬車の盗み聞き | 왕실 마차에서 엿들은 비밀 | Secret du carrosse royal | 《王室双马车驾隔空秘闻》 | 《王室双马车驾隔空秘闻》 | Cynewægnes Gehyrde Runa | Ra Varon Sola | 《从国王家的马车里听来的话》 | «Wángshì Shuāngmǎ Chējià Gékōng Mìwén» | Xuegr Igxxogmk Ubkxnkgxj Ykixkz | オウシツバシャノヌスミギキ | 《王室双马车驾隔空秘闻》 | — |
| `intel-archon-seal` | 《钟楼屋檐暗渡火漆印》 | Clocktower Eaves Wax Seal | 鐘楼の庇の封蝋印 | 종탑 처마 밀랍 인장 | Cachet de Cire des Corniches du Beffroi | 《钟楼屋檐暗渡火漆印》 | 《钟楼屋檐暗渡火漆印》 | Belltores Efeswaxinsegel | Siltar Pele Vax Nim | 《盖了这个印，半夜也能运东西》 | «Zhōnglóu Wūyán Àndù Huǒqīyìn» | Iruiqzuckx Kgbky Cgd Ykgr | ショウロウノヒサシノフウロウイン | 《钟楼屋檐暗渡火漆印》 | — |
| `intel-dragon-edict` | 《失龙三十五年王庭密诏副本》 | Copy of the Lost-Dragon Royal Edict | 失竜の王命書・写し | 실종된 용에 관한 왕명 사본 | Copie de l’édit sur le Dragon disparu | 《失龙三十五年王庭密诏副本》 | 《失龙三十五年王庭密诏副本》 | Þæs Forlorenan Dracan Cynegebodes Anlicnes | Nava Dran Ra Nimel Ri | 《龙死了三十五年，国王偷偷下的命令》 | «Shīlóng Sānshíwǔ Nián Wángtíng Mìzhào Fùběn» | Iuve ul znk Ruyz-Jxgmut Xuegr Kjoiz | シツリュウノオウメイショ・ウツシ | 《失龙三十五年王庭密诏副本》 | — |

## 13. Sivi Reputation Tiers（西维声望阶层）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `rep-notorious` | 暗影恶名 | Shadow Notorious | 影の悪名 | 그림자의 악명 | Figure de l’Ombre | 暗影恶名 | 暗影恶名 | Fullcuð Sceadugenga | Nesh Zarom | 大家都躲着你 | Ànyǐng Èmíng | Yngjuc Tuzuxouay | カゲノアクミョウ | 暗影恶名 | — |
| `rep-neutral` | 寻常行旅 | Passing Wayfarer | 通りすがりの旅人 | 지나가는 나그네 | Voyageur de Passage | 寻常行旅 | 寻常行旅 | Wegferend | Ranar | 路过的 | Xúncháng Xínglǚ | Vgyyotm Cgelgxkx | トオリスガリノタビビト | 寻常行旅 | — |
| `rep-trusted` | 驿镇贵客 | Honored Guest | 信頼される客人 | 신임받는 손님 | Hôte de Confiance | 驿镇贵客 | 驿镇贵客 | Arwyrðe Gæst | Or Savar | 镇上请你做客 | Yìzhèn Guìkè | Nutuxkj Makyz | シンライサレルキャクジン | 驿镇贵客 | — |
| `rep-honored` | 北境星勋 | Northern Star Laureate | 北境星勲の誉れ | 북부 별훈장 수훈자 | Lauréat de l’Étoile du Nord | 北境星勋 | 北境星勋 | Norðsteorran Weorðmynd | Nor Sel Orin | 北边给你发奖章 | Běijìng Xīngxūn | Tuxznkxt Yzgx Rgaxkgzk | ホッキョウセイクンノホマレ | 北境星勋 | — |

## 14. Codex Volumes（晨露博物志七卷）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `codex-title` | 晨露博物志 | Dewlight Compendium | 朝露博物誌 | 이슬빛 박물지 | Compendium de Rosée | 晨露博物志 | 晨露博物志 | Deawleohtes Boc | Aural Nem | 这地方的说明书 | Chénlù Bówùzhì | Jkcromnz Iusvktjoas | アサツユハクブツシ | 晨露博物志 | `Dewlight Encyclopedia`, `Morning Dew Wiki` |
| `codex-creatures` | 庭院敌影 | Garden Denizens | 庭園の異形 | 정원의 이형 | Habitants des Jardins | 庭院敌影 | 庭院敌影 | Geardbuend | Venari | 院子里的小怪 | Tíngyuàn Díyǐng | Mgxjkt Jktofkty | テイエンノイギョウ | 庭院敌影 | — |
| `codex-bosses` | 精英与守关者 | Elites & Guardians | 精鋭と守護者 | 정예와 수호자 | Élites et Gardiens | 精英与守关者 | 精英与守关者 | Duguð ond Weardas | Dari e Vakari | 厉害的怪和守门人 | Jīngyīng yǔ Shǒuguānzhě | Krozky & Magxjogty | セイエイトシュゴシャ | 精英与守关者 | — |
| `codex-boons` | 祝福与羁绊 | Blessings & Synergies | 祝福と共鳴 | 축복과 공명 | Bénédictions et Résonances | 祝福与羁绊 | 祝福与羁绊 | Bletsunga ond Samswegas | Eni e Losen | 能拿什么好处 | Zhùfú yǔ Jībàn | Hrkyyotmy & Yetkxmoky | シュクフクトキョウメイ | 祝福与羁绊 | — |
| `codex-skills` | 剑舞与战技 | Blade Arts & Skills | 剣舞と戦技 | 검무와 전투 기술 | Arts de la Lame et Techniques | 剑舞与战技 | 剑舞与战技 | Sweordcræft ond Guðlist | Sar e Dalren | 怎么用剑 | Jiànwǔ yǔ Zhànjì | Hrgjk Gxzy & Yqorry | ケンブトセンギ | 剑舞与战技 | — |
| `codex-world` | 六园风物志 | Atlas of the Six Gardens | 六庭風物誌 | 여섯 정원 풍물지 | Atlas des Six Jardins | 六园风物志 | 六园风物志 | Boc þara Siex Gearda | Sai Ven Nem | 六个园子里有什么 | Liùyuán Fēngwùzhì | Gzrgy ul znk Yod Mgxjkty | ロクテイフウブツシ | 六园风物志 | — |
| `codex-music` | 庭院原声鉴赏 | Original Soundtrack | オリジナルサウンドトラック | 오리지널 사운드트랙 | Bande Originale | 庭院原声鉴赏 | 庭院原声鉴赏 | Geardes Dreamas | Ven Lori | 游戏里的歌和曲子 | Tíngyuàn Yuánshēng Jiànshǎng | Uxomotgr Yuatjzxgiq | オリジナルサウンドトラック | 庭院原声鉴赏 | — |
| `codex-chronicles` | 纪元与阵营志 | Chronicles & Factions | 年代記と勢力誌 | 연대기와 세력지 | Chroniques et Factions | 纪元与阵营志 | 纪元与阵营志 | Gearboc ond Þeoda | Yar Nem e Vani | 以前出了什么事 | Jìyuán yǔ Zhènyíngzhì | Inxutoirky & Lgizouty | ネンダイキトセイリョクシ | 纪元与阵营志 | — |

## 15. Additional Canonical Names（世界观补充名称）

| Term ID | 简体中文 (`zh-CN`) | English (`en-US`) | 日本語 (`ja-JP`) | 한국어 (`ko-KR`) | Français (`fr-FR`) | 文言文 (`lzh`) | 近代白话文 (`zh-CN-x-jindai`) | Ealdenglisc (`ang`) | Sivi Lera (`art-x-sivi`) | 初级中文水平 (`zh-CN-x-plain`) | cn-pinyin | Caesar cipher+6 (`en-x-caesar6`) | カタカナ (`ja-Kana`) | 镜像中文 (`zh-CN-x-mirror`) | Forbidden Aliases |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `person-elenoa` | 艾蕾诺亚 | Elenoa | エレノア | 엘레노아 | Elenoa | 艾蕾诺亚 | 艾蕾诺亚 | Elenoa | Elenoa | 艾蕾诺亚 | Àilěinuòyà | Krktug | エレノア | 艾蕾诺亚 | — |
| `person-serena` | 塞蕾娜 | Serena | セレナ | 세레나 | Serena | 塞蕾娜 | 塞蕾娜 | Serena | Serena | 塞蕾娜 | Sàilěinà | Ykxktg | セレナ | 塞蕾娜 | — |
| `person-morga` | 莫尔加 | Morga | モルガ | 모르가 | Morga | 莫尔加 | 莫尔加 | Morga | Morga | 莫尔加 | Mò'ěrjiā | Suxmg | モルガ | 莫尔加 | — |
| `mount-rafael` | 拉法瑞尔山 | Mount Rafael | ラファリエル山 | 라파리엘산 | Mont Rafael | 拉法瑞尔山 | 拉法瑞尔山 | Rafaeles Beorg | Rafael Bar | 拉法瑞尔山 | Lāfǎruì'ěr Shān | Suatz Xglgkr | ラファリエルサン | 拉法瑞尔山 | — |
| `seal-edict` | 星穹封关敕令 | Celestial Seal Edict | 星穹封関令 | 성궁 봉문 칙령 | Édit céleste de fermeture | 星穹封关敕令 | 星穹封关敕令 | Heofonfæstenes Gebod | Sari Kan Tavir | 上头说了不许过 | Xīngqióng Fēngguān Chìlìng | Ikrkyzogr Ykgr Kjoiz | セイキュウフウカンレイ | 星穹封关敕令 | — |
| `celestial-court` | 星穹王庭 | Celestial Court | 星穹王宮 | 성궁 왕실 | Cour céleste | 星穹王庭 | 星穹王庭 | Heofonhof | Sari Ravar | 天上的王宫 | Xīngqióng Wángtíng | Ikrkyzogr Iuaxz | セイキュウオウキュウ | 星穹王庭 | — |
| `high-court` | 高庭 | High Court | 雲上の高廷 | 천상 궁정 | Haute Cour | 高庭 | 高庭 | Heahhof | Alta Var | 天上管事的那帮人 | Gāotíng | Nomn Iuaxz | ウンジョウノコウテイ | 高庭 | — |
| `sivi-highroad` | 西维大公路 | Sivi Highroad | シーヴィ大街道 | 시비 대로 | Grande Route de Sivi | 西维大公路 | 西维大公路 | Sivi Herepað | Sivi Daran | 西维大路 | Xīwéi Dàgōnglù | Yobo Nomnxugj | シーヴィダイカイドウ | 西维大公路 | — |
| `lantern-blade` | 灯剑 | Lantern-Blade | 灯剣 | 등불검 | Lame-Lanterne | 灯剑 | 灯剑 | Blæcernsweord | Lan Sar | 会亮的剑 | Dēngjiàn | Rgtzkxt-Hrgjk | トモシビノツルギ | 灯剑 | — |
| `windwatch-cliff` | 望风崖 | Windwatch Cliff | 風見の崖 | 바람굽이 절벽 | Falaise du Guet-des-Vents | 望风崖 | 望风崖 | Windweardes Clif | Vevak Baran | 大风崖 | Wàngfēng Yá | Cotjcgzin Iroll | カザミノガケ | 望风崖 | — |
| `archon-manor` | 执政官府邸 | Archon Manor | 執政官邸 | 집정관 저택 | Manoir de l’Archonte | 执政官府邸 | 执政官府邸 | Ealdormannes Heall | Taren Var | 管事的家 | Zhízhèngguān Fǔdǐ | Gxinut Sgtux | シッセイカンテイ | 执政官府邸 | — |
| `astrolabe-lift` | 星盘昇空仪 | Astrolabe Lift | 星盤昇降機 | 별판 승강기 | Ascenseur astral | 星盘昇空仪 | 星盘昇空仪 | Steorranscifan Lyftung | Selvol Alta | 送你上天的星星盘 | Xīngpán Shēngkōngyí | Gyzxurghk Rolz | セイバンショウコウキ | 星盘昇空仪 | — |
| `moon-stag` | 月之鹿 | Moon-Stag | 月鹿 | 달의 사슴 | Biche lunaire | 月之鹿 | 月之鹿 | Monanheorot | Lunara | 月亮鹿 | Yuè zhī Lù | Suut-Yzgm | ツキジカ | 月之鹿 | — |
| `old-gardener` | 旧园丁 | Old Gardener | 老庭師 | 늙은 정원사 | Vieux Jardinier | 旧园丁 | 旧园丁 | Se Ealda Wyrtweard | Eren Venar | 从前种花的老头 | Jiù Yuándīng | Urj Mgxjktkx | ロウニワシ | 旧园丁 | — |
| `elf-patrol` | 精灵国四兵种巡卫军团 | Four Corps of the Elven Patrol | エルフ王国の四兵科巡察隊 | 엘프 왕국 4개 병과 순찰대 | Les quatre corps de la patrouille elfique | 精灵国四兵种巡卫军团 | 精灵国四兵种巡卫军团 | Feower Weardwerod Ylfa | Eli Kai Vak Seli | 四个尖耳朵马戏团 | Jīnglíngguó Sì Bīngzhǒng Xúnwèi Jūntuán | Luax Iuxvy ul znk Krbkt Vgzxur | エルフオウコクノヨンヘイカジュンサツタイ | 精灵国四兵种巡卫军团 | — |
| `celestial-elven-realm` | 星穹精灵国 | Celestial Elven Realm | 星穹エルフ国 | 성궁 엘프 왕국 | Royaume céleste des Elfes | 星穹精灵国 | 星穹精灵国 | Heofonylfa Rice | Sari Eli Van | 天上的尖耳朵国 | Xīngqióng Jīnglíngguó | Ikrkyzogr Krbkt Xkgrs | セイキュウエルフコク | 星穹精灵国 | — |
| `star-dragon-gate` | 星龙古门 | Star-Dragon Gate | 星竜の古門 | 별용의 옛 관문 | Porte du Dragon stellaire | 星龙古门 | 星龙古门 | Steorrandracan Geat | Seldran Tor | 通往龙国的老门 | Xīnglóng Gǔmén | Yzgx-Jxgmut Mgzk | セイリュウノコモン | 星龙古门 | — |
| `dragon-realm` | 龙之国 | Dragon Realm | 竜の国 | 용의 나라 | Royaume des Dragons | 龙之国 | 龙之国 | Dracena Rice | Dran Van | 龙国 | Lóng zhī Guó | Jxgmut Xkgrs | リュウノクニ | 龙之国 | — |
| `border-compact` | 界约 | Border Compact | 境界の盟約 | 경계 맹약 | Pacte des frontières | 界约 | 界约 | Mearctreow | Kel Vel | 两边说好的规矩 | Jièyuē | Huxjkx Iusvgiz | キョウカイノメイヤク | 界约 | — |
| `royal-regalia` | 王室宝具 | Noble Regalia | 王家の宝具 | 왕실 보구 | Relique de la Couronne | 王室宝具 | 王室宝具 | Cynegestreon | Ra Orvel | 国王家压箱底的宝贝 | Wángshì Bǎojù | Tuhrk Xkmgrog | オウケノホウグ | 王室宝具 | — |
| `super-tier-magic` | 超位级魔法 | Super-Tier Magic | 超位魔法 | 초위 마법 | magie de rang suprême | 超位级魔法 | 超位级魔法 | Heahgaldor | Alta San | 一下能把园子炸没的魔法 | Chāowèijí Mófǎ | Yavkx-Zokx Sgmoi | チョウイマホウ | 超位级魔法 | — |
| `sivi-vanguard` | 西维先遣队 | Sivi Vanguard | シーヴィ先遣隊 | 시비 선봉대 | Avant-garde de Sivi | 西维先遣队 | 西维先遣队 | Sivi Foreweard | Sivi Voran | 西维派来打听事的仨人 | Xīwéi Xiānqiǎnduì | Yobo Bgtmagxj | シーヴィセンケンタイ | 西维先遣队 | — |
| `morning-mist-tavern` | 晨雾酒馆 | Morning Mist Tavern | 朝霧の酒場 | 아침안개 선술집 | Taverne de Brume-Aube | 晨雾酒馆 | 晨雾酒馆 | Morgenmistes Ealuhus | Aseva Meran | 镇上酒馆 | Chénwù Jiǔguǎn | Suxtotm Soyz Zgbkxt | アサギリノサカバ | 晨雾酒馆 | — |
| `dual-cast` | 双咏唱 | Dual-Cast | 双詠唱 | 이중 영창 | double incantation | 双咏唱 | 双咏唱 | Twifald Galdor | Dusan | 一手一个魔法 | Shuāng Yǒngchàng | Jagr-Igyz | ソウエイショウ | 双咏唱 | — |
| `void-chains` | 虚空锁链 | Void Chains | 虚空の鎖 | 공허의 사슬 | Chaînes du Vide | 虚空锁链 | 虚空锁链 | Idelnesse Racenta | Osa Sen | 捆得人动不了的黑链子 | Xūkōng Suǒliàn | Buoj Ingoty | コクウノクサリ | 虚空锁链 | — |
| `frost-slumber` | 霜眠 | Frost-Slumber | 霜眠 | 서리잠 | Sommeil de Givre | 霜眠 | 霜眠 | Forstslæp | Isoma | 冻得睡着了 | Shuāngmián | Lxuyz-Yrashkx | ソウミン | 霜眠 | — |

## 16. 文言戏本常用语

章回正文可用「话说」「却说」衔接。塞蕾娜爱挖苦，罗兰说话较直，府邸人物讲究公文措辞。玩法提示保留按键、数值、时限与触发条件。

游戏内打开晨露博物志，搜索「名物对照」，在《铁门记》中可展开常用词速查。

| 消息键 | 简体原称 | 本卷所称 |
|---|---|---|
| `title.newJourney` | 开启旅程 → | 开卷启行 → |
| `title.continueJourney` | 继续旅程 → | 续读前回 → |
| `title.controls` | 操作说明 | 行旅要诀 |
| `pause.backTitle` | 返回标题 | 归卷首 |
| `pause.checkpoint` | 回到检查点 | 归碑休整 |
| `pause.tab.日志` | 日志 | 手记 |
| `pause.tab.背包` | 背包 | 行囊 |
| `codex.ui.unlockedOnlyOff` | 仅看已解锁 | 惟阅已启 |
| `codex.ui.blockTactics` | 克制与实战对策 · TACTICS | 破敌之法 |
| `cinema.skipDefault` | 跳过演出 (Esc) ⏭ | 径过此折（Esc）⏭ |

## 17. 晨露新报洋名对照

近代白话文版把晚清市井小说与民初报章揉在一处。《孔乙己》的酒馆让闲话和几个动作带出讽刺。《官场现形记》中礼数与实情各行其是，适合府邸对白。《二十年目睹之怪现状》从商埠见闻讲起，给报馆访录一个站得住的叙述人。告白、公牍与报章题目的声调另参考《新青年》上的文字。游戏里的按键、数值、地点及行动条件照实写明。[鲁迅《孔乙己》](https://zh.wikisource.org/wiki/孔乙己) · [李宝嘉《官场现形记》第一回](https://zh.wikisource.org/wiki/官場現形記/01) · [吴趼人《二十年目睹之怪现状》](https://www.gutenberg.org/ebooks/24099) · [陈独秀《敬告青年》](https://zh.wikisource.org/wiki/敬告青年)

「烟士披里纯」有梁启超同名文作书证，「德律风」见谭嗣同《仁学》。「幽默」在诙谐之义上借自英语，「沙龙」来自法语。「德谟克拉西」属五四前后的译法，辞书记有瞿秋白用例。「开麦拉」「引得」采用辞书可查的音译，用在镜头与书刊语境。本作所拟洋名另标「本作戏拟」。[烟士披里纯](https://www.zdic.net/hans/烟士披里纯) · [德律风](https://www.zdic.net/hans/德律风) · [幽默](https://www.zdic.net/hans/幽默) · [沙龙](https://www.zdic.net/hans/沙龙) · [摩登](https://www.zdic.net/hans/摩登) · [密斯](https://www.zdic.net/hans/密斯) · [开麦拉](https://www.zdic.net/hans/开麦拉) · [引得](https://www.zdic.net/hans/引得) · [赛因斯](https://www.zdic.net/hans/赛因斯) · [德谟克拉西](https://www.zdic.net/hans/德谟克拉西)

游戏内打开图鉴可搜「洋名对照」、英文原词或本报写法，在《铁门调查记》展开查阅。

| 原词 | 本报写法 | 中文释义 | 来历 |
|---|---|---|---|
| Inspiration | 烟士披里纯 | 灵感 | 旧译 |
| Telephone | 德律风 | 电话 | 旧译 |
| Humour | 幽默 | 诙谐风趣 | 旧译 |
| Salon | 沙龙 | 文艺聚会，法语借词 | 借词 |
| Modern | 摩登 | 时髦，合乎时尚 | 借词 |
| Miss | 密斯 | 小姐，称呼用语 | 旧译 |
| Camera | 开麦拉 | 摄影机 | 有据音译 |
| Index | 引得 | 书刊索引 | 有据音译 |
| Science | 赛因斯 | 科学 | 旧译 |
| Democracy | 德谟克拉西 | 民主 | 旧译 |
| Start | 斯达脱 | 开始 | 本作戏拟 |
| Save | 赛孚 | 存档 | 本作戏拟 |
| Codex | 科代克斯 | 图鉴 | 本作戏拟 |
| Dash | 达许 | 冲刺 | 本作戏拟 |
| Parry | 派里 | 招架 | 本作戏拟 |
| Combo | 康波 | 连招 | 本作戏拟 |
| Boss | 鲍司 | 首领 | 本作戏拟 |
| Rematch | 里麦赤 | 再战 | 本作戏拟 |
| O.K. | 欧凯 | 好，照办 | 本作戏拟 |
| Extra | 爱克斯特拉 | 报纸的号外 | 本作戏拟 |
| Proof | 普鲁夫 | 付印前的校样 | 本作戏拟 |
| Interview | 英特维攸 | 采访 | 本作戏拟 |
| Match | 麦赤 | 比试，对局 | 本作戏拟 |
