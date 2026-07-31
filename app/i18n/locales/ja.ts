import { en } from "./en";

export const ja: Record<keyof typeof en, string> = {
  ...en,
  "common.home":"ホーム","common.returnHome":"ホームへ戻る","common.resetGame":"現在のゲームをリセット","common.case":"事件","common.locked":"未解放","common.solved":"解決済み","common.time":"タイム","common.mistakes":"ミス","common.hints":"ヒント","common.who":"だれ","common.where":"どこ","common.what":"なに",
  "brand.name":"にくきゅう探偵館","brand.subtitle":"ほっこりミステリークラブ",
  "header.homeLabel":"にくきゅう探偵館のホーム","header.toggleSound":"効果音を切り替える","loading.opening":"探偵館を開けています…",
  "home.kicker":"毎日、新しい謎","home.titleLead":"小さな肉球。","home.titleAccent":"大きなミステリー。","home.description":"ほっこり数独を完成させ、目撃メモを開き、9匹の猫と事件を解決しましょう。","home.continue":"事件を続ける","home.begin":"冒険を始める","home.caseSelect":"事件を選ぶ","home.casesSolved":"解決した事件","home.catsMet":"出会った猫","home.starsEarned":"獲得した星","home.artBadge":"ほっこり謎解きアドベンチャー","home.newGame":"ニューゲーム","home.newGameHint":"事件と難易度を選ぶ","home.collection":"猫コレクション","home.collectionHint":"探偵仲間に会う","home.settings":"設定","home.settingsHint":"音・動き・言語","home.credits":"クレジット","home.creditsHint":"このオリジナルゲームについて",
  "settings.kicker":"設定","settings.title":"探偵館をあなた好みに","settings.description":"設定はこの端末に保存されます。","settings.sound":"効果音","settings.soundHint":"ボタン、手がかり、成功時の音","settings.music":"音楽","settings.musicHint":"やさしい探偵館のBGM","settings.animations":"アニメーション","settings.animationsHint":"バウンス、紙吹雪、画面切替","settings.language":"言語","settings.languageHint":"表示言語","settings.english":"English","settings.traditionalChinese":"繁體中文","settings.japanese":"日本語",
  "settings.reasoning":"推理アシスト","settings.reasoningHint":"論理的に安全な候補除外だけを自動適用します。","settings.manual":"手動","settings.assisted":"アシスト",
  "home.sceneDescription":"手がかりを読み、動物たちを場面に配置し、被害者と二人きりだった動物を見つけましょう。","newGame.sceneClues":"最初の手がかり：{{count}}",
  "newGame.kicker":"新しい調査","newGame.title":"ペースを選ぼう","newGame.description":"解放済みの事件は、どの難易度でも再挑戦できます。","newGame.givens":"数独のヒント数字：{{count}}","newGame.starMinutes":"3つ星は{{count}}分以内",
  "difficulty.easy":"かんたん","difficulty.medium":"ふつう","difficulty.hard":"むずかしい","difficulty.expert":"エキスパート",
  "cases.kicker":"事件ファイル","cases.title":"次のミステリーを選ぼう","cases.description":"すべての事件に独自の物語、答え、再現可能なパズルがあります。","cases.notPlayed":"未プレイ",
  "intro.uniquePuzzle":"答えはひとつ","intro.witnessNotes":"目撃メモ {{count}}件","intro.featuring":"登場する猫","intro.start":"調査を始める",
  "collection.kicker":"猫コレクション","collection.title":"探偵館の猫たち","collection.description":"事件を解決して、ポートレートと物語を開放しましょう。","collection.mysteryCat":"謎の猫","collection.lockedHint":"もっと事件を解決すると会えます。","collection.birthday":"誕生日","collection.personality":"性格","collection.favoriteFood":"好きな食べ物","collection.hobby":"趣味",
  "credits.description":"小さな肉球と丁寧な推理、やさしい結末を描く数独ミステリー。","credits.originalTitle":"すべてオリジナル","credits.originalText":"キャラクター、物語、UI、イラスト、ゲーム文章はすべて本作のために制作されました。","credits.careTitle":"心をこめて","credits.careText":"遊びやすく拡張可能な、製品品質のパズルアドベンチャーとして設計しました。","credits.copyright":"© 2026 にくきゅう探偵館。オリジナル作品。",
  "game.saveHome":"保存してホームへ","game.suspects":"容疑者","game.markHelp":"数独を解いた後、項目をタップすると「候補・除外・クリア」と切り替わります。","game.board":"数独ボード","game.undo":"元に戻す","game.redo":"やり直す","game.notes":"メモ","game.hint":"ヒント","game.erase":"消す","game.solved":"数独クリア！","game.solvedHint":"目撃メモと推理ボードが開きました。","game.continue":"調査を続ける","game.witnessNotes":"目撃メモ","game.hiddenClue":"数独を完成させると、このメモが読めます。","game.notesSealed":"メモはまだ封印中","game.solveBoardFirst":"先に数字ボードを完成させましょう。","game.detectiveBoard":"探偵ボード","game.detectiveHint":"最終回答を選び、メモボタンで候補を整理しましょう。","game.present":"推理を発表","game.wrongTitle":"どこかが合いません","game.review":"メモを見直す","game.markEntity":"{{name}}をマーク",
  "complete.closed":"事件解決","complete.next":"次の事件","complete.replay":"もう一度","complete.unknownCat":"不明な猫","complete.unknownPlace":"不明な場所","complete.unknownItem":"不明なアイテム",
  "error.title":"猫の手が事件ファイルを乱してしまいました","error.description":"コレクションと解決済み事件は安全です。ホームへ戻るか、現在の調査だけをリセットできます。",
  "art.alt":"にくきゅう探偵館のオリジナル猫探偵","art.fallback":"探偵たちはポートレートを準備中です。",
};
