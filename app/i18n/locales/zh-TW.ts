import { en } from "./en";

export const zhTW: Record<keyof typeof en, string> = {
  ...en,
  "common.home":"首頁","common.returnHome":"返回首頁","common.resetGame":"重設目前遊戲","common.case":"案件","common.locked":"未解鎖","common.solved":"已解決","common.time":"時間","common.mistakes":"錯誤","common.hints":"提示","common.who":"誰","common.where":"哪裡","common.what":"什麼",
  "brand.name":"貓掌偵探館","brand.subtitle":"溫馨推理俱樂部",
  "header.homeLabel":"返回貓掌偵探館首頁","header.toggleSound":"切換音效","loading.opening":"偵探館開門中…",
  "home.kicker":"每天都有新謎題","home.titleLead":"小小貓掌，","home.titleAccent":"大大謎團。","home.description":"完成溫馨的數獨棋盤、解鎖目擊筆記，幫助九隻好奇貓咪破解偵探館的每個案件。","home.continue":"繼續案件","home.begin":"展開冒險","home.caseSelect":"選擇案件","home.casesSolved":"已解案件","home.catsMet":"已認識貓咪","home.starsEarned":"獲得星星","home.artBadge":"溫馨的解謎冒險","home.newGame":"新遊戲","home.newGameHint":"選擇案件與難度","home.collection":"貓咪圖鑑","home.collectionHint":"認識你的偵探夥伴","home.settings":"設定","home.settingsHint":"音效、動畫與語言","home.credits":"製作名單","home.creditsHint":"關於這款原創遊戲",
  "settings.kicker":"設定","settings.title":"打造你的偵探館","settings.description":"偏好設定會儲存在這台裝置。","settings.sound":"音效","settings.soundHint":"按鈕、線索與成功音效","settings.music":"音樂","settings.musicHint":"柔和的偵探館背景音樂","settings.animations":"動畫","settings.animationsHint":"彈跳、彩紙與轉場","settings.language":"語言","settings.languageHint":"介面語言","settings.english":"English","settings.traditionalChinese":"繁體中文","settings.japanese":"日本語",
  "settings.reasoning":"推理協助","settings.reasoningHint":"只自動套用邏輯上安全的候選排除。","settings.manual":"手動","settings.assisted":"輔助",
  "home.sceneDescription":"閱讀線索、把每隻動物配置到場景中，找出誰與受害者單獨相處。","newGame.sceneClues":"{{count}} 條起始線索",
  "newGame.kicker":"新的調查","newGame.title":"選擇你的步調","newGame.description":"你可以從檔案庫以任何難度重玩已解鎖案件。","newGame.givens":"{{count}} 個數獨提示數字","newGame.starMinutes":"三星時間為 {{count}} 分鐘",
  "difficulty.easy":"簡單","difficulty.medium":"普通","difficulty.hard":"困難","difficulty.expert":"專家",
  "cases.kicker":"案件檔案庫","cases.title":"選擇下一個謎團","cases.description":"每個案件都有專屬故事、答案與可重現的謎題。","cases.notPlayed":"尚未遊玩",
  "intro.uniquePuzzle":"唯一解謎題","intro.witnessNotes":"{{count}} 份目擊筆記","intro.featuring":"登場角色","intro.start":"開始調查",
  "collection.kicker":"貓咪圖鑑","collection.title":"偵探館的貓咪偵探","collection.description":"完成案件，解鎖肖像與個人故事。","collection.mysteryCat":"神秘貓咪","collection.lockedHint":"完成更多案件來認識這位偵探。","collection.birthday":"生日","collection.personality":"個性","collection.favoriteFood":"喜愛食物","collection.hobby":"興趣",
  "credits.description":"一場關於小小貓掌、細心思考與溫柔結局的數獨推理冒險。","credits.originalTitle":"完全原創","credits.originalText":"所有角色、故事、介面、插圖與遊戲文字皆為本專案原創。","credits.careTitle":"用心製作","credits.careText":"以無障礙、可擴充且具商業品質的解謎冒險為目標。","credits.copyright":"© 2026 貓掌偵探館。原創作品。",
  "game.saveHome":"儲存並回首頁","game.suspects":"嫌疑貓咪","game.markHelp":"解完數獨後，點擊項目可循環標記：可能、排除、清除。","game.board":"數獨棋盤","game.undo":"復原","game.redo":"重做","game.notes":"筆記","game.hint":"提示","game.erase":"清除","game.solved":"數獨完成！","game.solvedHint":"目擊筆記與推理板已解鎖。","game.continue":"繼續調查","game.witnessNotes":"目擊筆記","game.hiddenClue":"完成數獨即可揭露這份筆記。","game.notesSealed":"筆記尚未解封","game.solveBoardFirst":"請先完成數字棋盤。","game.detectiveBoard":"偵探推理板","game.detectiveHint":"選擇最終答案，並用筆記按鈕標記可能性。","game.present":"提出推論","game.wrongTitle":"有些地方對不上","game.review":"重新檢查筆記","game.markEntity":"標記 {{name}}",
  "complete.closed":"案件偵破","complete.next":"下一案件","complete.replay":"重新遊玩","complete.unknownCat":"未知貓咪","complete.unknownPlace":"未知地點","complete.unknownItem":"未知物品",
  "error.title":"有隻貓掌弄亂了案件檔案","error.description":"你的圖鑑與已完成案件仍然安全。你可以返回偵探館，或只重設目前調查。",
  "art.alt":"貓掌偵探館的原創貓咪偵探","art.fallback":"偵探們正在準備肖像。",
};
