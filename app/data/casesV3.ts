import catsData from "./cats.json";
import type { CatProfile } from "../types/game";
import type {
  CaseV3,
  Constraint,
  LocalizedText,
  SceneArea,
  SceneCell,
  SceneObject,
  Suspect,
} from "../types/scene";
import { cellId } from "../types/scene";

const cats = catsData as CatProfile[];
const text = (en: string, zh: string, ja: string): LocalizedText => ({
  en,
  "zh-TW": zh,
  ja,
});

const sceneCopy = {
  cafe: {
    title: text("The Vanished Tuna", "消失的鮪魚", "消えたマグロ"),
    description: text(
      "This morning, just as the Cat Café was preparing to open, the owner discovered that the display tuna had vanished. Rebuild every route and find who reached it first.",
      "今天早上，Cat Café 正準備開門時，老闆發現展示用鮪魚不見了。請還原每條動線，找出最先接近現場的動物。",
      "今朝、Cat Café の開店準備中に、展示用のマグロが消えていることに店主が気づきました。みんなの動線を復元し、最初に現場へ着いた動物を見つけましょう。",
    ),
    ending: text(
      "Case closed! Mimi was the only one who could reach the missing tuna before opening. The little detective had moved it somewhere safe for safekeeping.",
      "案件結束！只有 Mimi 能在開門前接近失蹤的鮪魚。原來這位小偵探只是先把它移到安全的地方保管。",
      "事件解決！開店前に消えたマグロへ近づけたのは Mimi だけでした。小さな探偵は、なくさないよう安全な場所へ移していたのです。",
    ),
  },
  house: {
    title: text("The Midnight Crash", "午夜的碎裂聲", "真夜中の物音"),
    description: text(
      "A flowerpot fell in the family home just after midnight. The cats remember who passed each room—but no one saw the moment it happened.",
      "午夜過後，家中的花盆突然摔落。貓咪們記得彼此經過哪些房間，卻沒有人看見事發瞬間。",
      "真夜中、家の植木鉢が落ちました。猫たちは誰がどの部屋を通ったか覚えていますが、その瞬間を見た者はいません。",
    ),
    ending: text(
      "The room order and crossed routes place Mimi alone on the living-room side of the broken pot. The crash was an accident—but the pawprints were hers.",
      "房間順序與交叉動線證明，只有 Mimi 位於碎花盆的客廳側。這是一場意外，但現場的腳印確實屬於她。",
      "部屋の順序と交差する動線から、割れた鉢のリビング側にいたのは Mimi だけ。事故でしたが、足跡は彼女のものでした。",
    ),
  },
  library: {
    title: text("The Silent Bookmark", "寂靜書庫的書籤", "静かな書庫のしおり"),
    description: text(
      "A rare brass bookmark disappeared between the final bell and closing time. Six quiet witnesses left only relationships, distances, and room counts behind.",
      "閉館鐘響後，一枚珍貴的黃銅書籤不見了。六位安靜的目擊者只留下彼此位置、距離與房間數量的線索。",
      "閉館の鐘から戸締まりまでの間に、貴重な真鍮のしおりが消えました。六人の目撃者が残したのは位置関係、距離、部屋の人数だけです。",
    ),
    ending: text(
      "The archive count, the key near the collection, and the bookmarks around the reading tables leave one route untouched: Mimi reached the evidence table alone.",
      "收藏書庫的人數、鑰匙聲與閱讀桌旁的書籤彼此吻合，只剩唯一動線：Mimi 獨自抵達證物桌。",
      "収蔵書庫の人数、鍵の音、閲覧テーブルのしおりを重ねると一つの経路だけが残り、Mimi だけが証拠の机へ到達しました。",
    ),
  },
};

const themeAreas: Record<"cafe" | "house" | "library", SceneArea[]> = {
  cafe: [
    { id: "evidence", name: text("Evidence Spot", "案發位置", "証拠地点"), closed: true, color: "#f7b7a3" },
    { id: "counter", name: text("Coffee Counter", "咖啡吧台", "コーヒーカウンター"), closed: true, color: "#f2c98d" },
    { id: "window", name: text("Quiet Nook", "安靜角落", "静かな一角"), closed: true, color: "#f5dda4" },
    { id: "play", name: text("Café Seating", "咖啡座", "カフェ席"), closed: true, color: "#c9d8a5" },
    { id: "lounge", name: text("Play Lounge", "遊戲休息區", "プレイラウンジ"), closed: true, color: "#efd4b6" },
    { id: "courtyard", name: text("Toy Corner", "玩具角落", "おもちゃコーナー"), closed: true, color: "#aecb91" },
  ],
  house: [
    { id: "evidence", name: text("Evidence Spot", "案發位置", "証拠地点"), closed: true, color: "#f7b7a3" },
    { id: "bathroom", name: text("Bathroom", "浴室", "浴室"), closed: true, color: "#a9d0cf" },
    { id: "kitchen", name: text("Kitchen & Dining", "廚房與餐廳", "キッチンとダイニング"), closed: true, color: "#e3ba7c" },
    { id: "bedroom", name: text("Bedroom", "臥室", "寝室"), closed: true, color: "#dca5a0" },
    { id: "living", name: text("Living Room", "客廳", "リビング"), closed: true, color: "#c8b886" },
    { id: "garage", name: text("Garage", "車庫", "ガレージ"), closed: true, color: "#96999b" },
    { id: "garden", name: text("Garden Patio", "花園露台", "庭のテラス"), closed: true, color: "#9fc280" },
  ],
  library: [
    { id: "evidence", name: text("Evidence Spot", "案發位置", "証拠地点"), closed: true, color: "#f7b7a3" },
    { id: "reading", name: text("Reading Hall", "閱讀大廳", "閲覧ホール"), closed: true, color: "#b58b58" },
    { id: "counter", name: text("Librarian Counter", "館員櫃台", "司書カウンター"), closed: true, color: "#9b7049" },
    { id: "study", name: text("Quiet Study", "安靜書房", "静かな書斎"), closed: true, color: "#65705b" },
    { id: "archives", name: text("Locked Archives", "上鎖書庫", "施錠書庫"), closed: true, color: "#6f6760" },
    { id: "window", name: text("Window Nook", "窗邊角落", "窓辺の一角"), closed: true, color: "#667e83" },
    { id: "conservatory", name: text("Conservatory", "室內花園", "温室"), closed: true, color: "#648267" },
  ],
};

const portraits = Object.fromEntries(cats.map((cat) => [cat.id, cat.portrait]));

type CastOverride = { portrait: string; emoji: string; species: string; accessory: string };

const makeSuspects = (count: number, cast?: Record<string, CastOverride>): Suspect[] =>
  cats.slice(0, count).map((cat) => ({
    id: cat.id,
    name: text(cat.name, cat.name, cat.name),
    emoji: cast?.[cat.id]?.emoji ?? cat.emoji ?? "🐱",
    portrait: cast?.[cat.id]?.portrait ?? portraits[cat.id],
    color: cat.themeColor,
    attributes: {
      color: cat.color,
      species: cast?.[cat.id]?.species ?? "cat",
      accessory: cast?.[cat.id]?.accessory,
      personality: [cat.personality.toLowerCase()],
    },
  }));

function areaFor(theme: "cafe" | "house" | "library", row: number, column: number, size: number) {
  if (theme === "cafe") {
    if (row <= 1 && column <= 3) return "counter";
    if (row <= 2 && column >= 4) return "window";
    if (row >= 3 && column <= 2) return "play";
    if (row >= 4 && column >= 4) return "courtyard";
    return "lounge";
  }
  if (theme === "house") {
    if (row <= 1 && column <= 2) return "bathroom";
    if (row <= 2 && column >= 3) return "kitchen";
    if (row >= 2 && row <= 4 && column <= 2) return "bedroom";
    if (row >= size - 2) return "garden";
    if (column >= size - 2 && row >= 3) return "garage";
    return "living";
  }
  if (row <= 1 && column <= 4) return "counter";
  if (row <= 2 && column >= 5) return "study";
  if (row >= 3 && column >= size - 2 && row <= 5) return "archives";
  if (row >= size - 2 && column <= 2) return "window";
  if (row >= size - 2 && column >= size - 2) return "conservatory";
  return "reading";
}

function makeScene(
  theme: "cafe" | "house" | "library",
  size: number,
  victimArea: string,
): { cells: SceneCell[]; objects: SceneObject[] } {
  const cells: SceneCell[] = [];
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const boundary = column === 0 || row === size - 1;
      const isVictim = row === size - 1 && column === 0;
      const isCulpritRoute = row === 0 && column === 1;
      const areaId = isVictim || isCulpritRoute ? victimArea : areaFor(theme, row, column, size);
      cells.push({
        row,
        column,
        tileType: boundary ? "boundary" : "scene",
        areaId,
        walkable: !boundary,
        objectIds: [],
        tags: [
          areaId,
          row === 0 ? "north-window" : "",
          column === size - 1 ? "east-window" : "",
        ].filter(Boolean),
        ...(isVictim ? { victimId: "victim" } : {}),
      });
    }
  }
  const object = (
    id: string,
    type: string,
    row: number,
    column: number,
    name: LocalizedText,
  ): SceneObject => ({ id, type, cellId: cellId(row, column), name });
  const objects =
    theme === "cafe"
      ? [
          object("window-bench", "window-bench", 0, 2, text("🪟 Window Bench", "🪟 長窗椅", "🪟 窓際ベンチ")),
          object("coffee-counter", "coffee-counter", 1, 3, text("☕ Coffee Counter", "☕ 咖啡櫃台", "☕ コーヒーカウンター")),
          object("round-table", "round-table", 2, 2, text("🪑 Round Table", "🪑 大圓桌", "🪑 丸テーブル")),
          object("aquarium", "aquarium", 3, 5, text("🐠 Aquarium", "🐠 魚缸", "🐠 水槽")),
          object("toy-basket", "toy-basket", 4, 4, text("🧶 Toy Basket", "🧶 玩具籃", "🧶 おもちゃかご")),
        ]
      : theme === "house"
        ? [
            object("bathtub", "bathtub", 0, 1, text("Bathtub", "浴缸", "浴槽")),
            object("dining-table", "dining-table", 1, 4, text("Dining Table", "餐桌", "食卓")),
            object("sofa", "sofa", 4, 3, text("Sofa", "沙發", "ソファ")),
            object("workbench", "workbench", 4, 6, text("Workbench", "工作檯", "作業台")),
          ]
        : [
            object("front-desk", "front-desk", 0, 3, text("Front Desk", "館員櫃台", "受付")),
            object("bookshelf", "bookshelf", 3, 2, text("Bookshelf", "書架", "本棚")),
            object("evidence-table", "evidence-table", 4, 4, text("Evidence Table", "證物桌", "証拠の机")),
            object("archive-door", "archive-door", 4, 7, text("Archive Door", "書庫門", "書庫の扉")),
          ];
  for (const sceneObject of objects) {
    const occupied = cells.find((cell) => cellId(cell.row, cell.column) === sceneObject.cellId);
    if (!occupied) continue;
    occupied.objectIds.push(sceneObject.id);
    if (theme === "cafe") occupied.walkable = false;
  }
  return { cells, objects };
}

function relationshipClues(
  suspects: Suspect[],
  columnOrder: string[],
): Constraint[] {
  const constraints: Constraint[] = [];
  for (let index = 0; index < suspects.length - 1; index++) {
    const north = suspects[index];
    const south = suspects[index + 1];
    constraints.push({
      id: `north-${north.id}-${south.id}`,
      type: "relativeDirection",
      subjectId: north.id,
      otherId: south.id,
      direction: "north",
      clue: text(
        `${north.name.en} remembers staying on the north side of ${south.name.en}.`,
        `${north.name.en} 記得自己一直待在 ${south.name.en} 的北側。`,
        `${north.name.en} は ${south.name.en} の北側にいたことを覚えています。`,
      ),
    });
  }
  for (let index = 0; index < columnOrder.length - 1; index++) {
    const west = suspects.find((suspect) => suspect.id === columnOrder[index])!;
    const east = suspects.find((suspect) => suspect.id === columnOrder[index + 1])!;
    constraints.push({
      id: `west-${west.id}-${east.id}`,
      type: "relativeDirection",
      subjectId: west.id,
      otherId: east.id,
      direction: "west",
      clue: text(
        `${west.name.en} stayed west of ${east.name.en}.`,
        `${west.name.en} 的動線在 ${east.name.en} 西側。`,
        `${west.name.en} の動線は ${east.name.en} より西側でした。`,
      ),
    });
  }
  return constraints;
}

function makeCase(config: {
  id: string;
  caseNumber: number;
  size: number;
  count: number;
  difficulty: CaseV3["difficulty"];
  theme: "cafe" | "house" | "library";
  columns: number[];
  columnOrder: string[];
  directionCount: number;
  lifestyle: { suspectId: string; tag: string; objectType?: string; clue: LocalizedText }[];
  cast?: Record<string, CastOverride>;
  victimArea: string;
  victim: { name: LocalizedText; emoji: string };
  asset: string;
}): CaseV3 {
  const suspects = makeSuspects(config.count, config.cast);
  const solution = Object.fromEntries(
    suspects.map((suspect, index) => [suspect.id, cellId(index, config.columns[index])]),
  );
  const scene = makeScene(config.theme, config.size, config.victimArea);
  for (const lifestyle of config.lifestyle) {
    const target = scene.cells.find((cell) => cellId(cell.row, cell.column) === solution[lifestyle.suspectId]);
    target?.tags.push(lifestyle.tag);
  }
  const constraints: Constraint[] = [
    ...relationshipClues(suspects, config.columnOrder).slice(0, config.directionCount),
    ...config.lifestyle.map((item): Constraint =>
      item.objectType
        ? {
            id: `scene-${item.suspectId}-${item.objectType}`,
            type: "besideObject",
            suspectId: item.suspectId,
            objectType: item.objectType,
            clue: item.clue,
          }
        : {
            id: `scene-${item.suspectId}-${item.tag}`,
            type: "onTag",
            suspectId: item.suspectId,
            tag: item.tag,
            clue: item.clue,
          },
    ),
  ];

  if (config.theme === "cafe") {
    constraints.push(
      {
        id: "mimi-evidence-room",
        type: "inArea",
        suspectId: "mimi",
        areaId: "evidence",
        clue: text(
          "Mimi spent the morning in the little evidence nook where the empty tuna plate was found.",
          "Mimi 整個早上都待在發現鮪魚空盤的小案發區。",
          "Mimi は空のマグロ皿が見つかった小さな証拠区画で朝を過ごしました。",
        ),
      },
      {
        id: "oreo-lounge-room",
        type: "inArea",
        suspectId: "oreo",
        areaId: "lounge",
        clue: text(
          "Oreo spent the afternoon in the play lounge, watching the fish from there.",
          "Oreo 下午都待在遊戲休息區，從那裡看著魚兒。",
          "Oreo は午後をプレイラウンジで過ごし、そこから魚を眺めていました。",
        ),
      },
      {
        id: "courtyard-count",
        type: "areaOccupancy",
        areaId: "courtyard",
        count: 1,
        clue: text(
          "Only one animal spent time in the toy corner.",
          "只有一隻動物待過玩具角落。",
          "おもちゃコーナーにいた動物は一匹だけでした。",
        ),
      },
    );
  }

  if (config.theme === "house") {
    constraints.push(
      {
        id: "coco-tiger-different-room",
        type: "sameArea",
        subjectId: "coco",
        otherId: "tiger",
        negated: true,
        clue: text(
          "Coco and Tiger heard the crash from different rooms.",
          "Coco 與 Tiger 在不同房間聽見碎裂聲。",
          "Coco と Tiger は別々の部屋で物音を聞きました。",
        ),
      },
      {
        id: "garage-count",
        type: "areaOccupancy",
        areaId: "garage",
        count: 1,
        clue: text(
          "Exactly one cat checked the garage.",
          "正好只有一隻貓去過車庫。",
          "ガレージを確認した猫はちょうど一匹でした。",
        ),
      },
    );
  }

  if (config.theme === "library") {
    constraints.push(
      {
        id: "archive-count",
        type: "areaOccupancy",
        areaId: "archives",
        count: 2,
        clue: text(
          "Exactly two witnesses entered the locked archives.",
          "正好有兩位目擊者進入上鎖書庫。",
          "施錠書庫へ入った目撃者はちょうど二人でした。",
        ),
      },
      {
        id: "study-either-or",
        type: "eitherOr",
        left: {
          id: "study-left",
          type: "inArea",
          suspectId: "oreo",
          areaId: "archives",
          clue: text("Oreo entered the archives.", "Oreo 進入了檔案區。", "Oreo は書庫へ入りました。"),
        },
        right: {
          id: "study-right",
          type: "inArea",
          suspectId: "tiger",
          areaId: "study",
          clue: text("Tiger was in the study.", "Tiger 在書房。", "Tiger は書斎にいました。"),
        },
        clue: text(
          "Either Oreo entered the archives or Tiger visited the quiet study—but not both.",
          "Oreo 進入檔案區，或 Tiger 去過安靜書房；兩者只會成立一項。",
          "Oreo が書庫へ入ったか、Tiger が静かな書斎を訪れたか、そのどちらか一方だけです。",
        ),
      },
      {
        id: "luna-closer-than-milo",
        type: "closerToVictim",
        subjectId: "luna",
        otherId: "milo",
        clue: text(
          "Luna was closer to the missing bookmark than Milo.",
          "Luna 比 Milo 更靠近失蹤的書籤。",
          "Luna は Milo より消えたしおりの近くにいた。",
        ),
      },
      {
        id: "oreo-tiger-same-archive",
        type: "sameArea",
        subjectId: "oreo",
        otherId: "tiger",
        clue: text(
          "Oreo and Tiger both passed through the archive wing.",
          "Oreo 和 Tiger 都經過了檔案區。",
          "Oreo と Tiger はどちらも書庫エリアを通った。",
        ),
      },
      {
        id: "luna-coco-reading-room",
        type: "sameArea",
        subjectId: "luna",
        otherId: "coco",
        clue: text(
          "Luna and Coco both remember the warm wooden floor of the reading hall.",
          "Luna 與 Coco 都記得閱覽區溫暖的木地板。",
          "Luna と Coco はどちらも閲覧室の温かな木の床を覚えています。",
        ),
      },
    );
  }

  const copy = sceneCopy[config.theme];
  return {
    id: config.id,
    version: 3,
    caseNumber: config.caseNumber,
    title: copy.title,
    description: copy.description,
    difficulty: config.difficulty,
    scene: {
      rows: config.size,
      columns: config.size,
      cells: scene.cells,
      areas: themeAreas[config.theme],
      objects: scene.objects,
      backgroundAsset: config.asset,
    },
    suspects,
    victim: {
      id: "victim",
      name: config.victim.name,
      emoji: config.victim.emoji,
      cellId: cellId(config.size - 1, 0),
    },
    constraints,
    solution,
    culpritId: "mimi",
    hintSteps: [
      {
        level: 1,
        text: text(
          "Begin with the everyday detail that names a visible piece of furniture.",
          "先找出提到畫面中明顯家具的生活化證詞。",
          "まず、画面で見つけやすい家具に触れた日常の証言から始めましょう。",
        ),
      },
      {
        level: 2,
        text: text(
          "Cross-check that scene detail with room counts and relationships between cats.",
          "再把場景細節與房間數量、貓咪之間的關係交叉比對。",
          "その場面の手がかりを、部屋の人数と猫同士の関係に照らし合わせましょう。",
        ),
      },
      {
        level: 3,
        text: text(
          "Remember: no two cats can share the same horizontal or vertical route.",
          "別忘了：任兩隻貓都不能位於相同的橫向或縱向動線。",
          "同じ横方向・縦方向の経路を二匹の猫が共有することはできません。",
        ),
        suspectId: "mimi",
      },
      {
        level: 4,
        text: text(
          "Mimi's furniture clue and the route rule leave only this spot.",
          "Mimi 的家具線索配合動線規則後，只剩這個位置。",
          "Mimi の家具の手がかりと経路ルールを合わせると、この場所だけが残ります。",
        ),
        suspectId: "mimi",
        cellId: solution.mimi,
      },
    ],
    successText: copy.ending,
    unlockRequirement:
      config.caseNumber === 1
        ? { type: "default" }
        : {
            type: "completeCase",
            caseId: `case-${String(config.caseNumber - 1).padStart(3, "0")}`,
          },
    rewards: [{ catId: suspects.at(-1)?.id }],
  };
}

export const casesV3: CaseV3[] = [
  makeCase({
    id: "case-001",
    caseNumber: 1,
    size: 6,
    count: 5,
    difficulty: "easy",
    theme: "cafe",
    columns: [1, 2, 3, 4, 5],
    columnOrder: ["mimi", "milo", "luna", "oreo", "coco"],
    directionCount: 2,
    cast: {
      mimi: { portrait: "/assets/animals/case-001/mimi.webp", emoji: "🐱", species: "cat", accessory: "coral neckerchief" },
      milo: { portrait: "/assets/animals/case-001/milo.webp", emoji: "🐶", species: "dog", accessory: "teal bow tie" },
      luna: { portrait: "/assets/animals/case-001/luna.webp", emoji: "🐰", species: "rabbit", accessory: "round glasses" },
      oreo: { portrait: "/assets/animals/case-001/oreo.webp", emoji: "🐼", species: "panda", accessory: "green satchel" },
      coco: { portrait: "/assets/animals/case-001/coco.webp", emoji: "🦊", species: "fox", accessory: "detective cap" },
    },
    lifestyle: [
      { suspectId: "mimi", tag: "window-bench", objectType: "window-bench", clue: text("Mimi spent all morning resting beside the long window bench.", "Mimi 整個早上都在長窗椅旁休息。", "Mimi は朝からずっと長い窓際ベンチのそばで休んでいました。") },
      { suspectId: "milo", tag: "coffee-counter", objectType: "coffee-counter", clue: text("Milo waited beside the coffee counter, and its aroma lingered on his apron.", "Milo 一直待在咖啡櫃台旁，圍裙上還留著咖啡香。", "Milo はコーヒーカウンターのそばで待っていて、エプロンには香りが残っていました。") },
      { suspectId: "luna", tag: "round-table", objectType: "round-table", clue: text("Luna curled up for a nap beside the café's large round table.", "Luna 蜷在咖啡館的大圓桌旁打盹。", "Luna はカフェの大きな丸テーブルのそばで丸くなって眠っていました。") },
      { suspectId: "oreo", tag: "aquarium-view", objectType: "aquarium", clue: text("Oreo sat beside the aquarium, quietly watching the bubbles rise.", "Oreo 靜靜坐在魚缸旁，看著泡泡升起。", "Oreo は水槽のそばに座り、泡が昇るのを静かに眺めていました。") },
      { suspectId: "coco", tag: "toy-rug", objectType: "toy-basket", clue: text("Coco played beside the yarn-filled toy basket and left one tiny pawprint.", "Coco 在裝滿毛線的玩具籃旁玩耍，留下了一枚小腳印。", "Coco は毛糸の入ったおもちゃかごのそばで遊び、小さな足跡を一つ残しました。") },
    ],
    victimArea: "evidence",
    victim: { name: text("Missing Tuna Plate", "消失的鮪魚餐盤", "消えたマグロ皿"), emoji: "🐟" },
    asset: "/assets/scenes/case-001-cat-cafe.webp",
  }),
  makeCase({
    id: "case-002",
    caseNumber: 2,
    size: 7,
    count: 6,
    difficulty: "medium",
    theme: "house",
    columns: [1, 3, 2, 4, 6, 5],
    columnOrder: ["mimi", "luna", "milo", "oreo", "tiger", "coco"],
    directionCount: 3,
    lifestyle: [
      { suspectId: "mimi", tag: "bedside", clue: text("Mimi found a loose petal beside the bedroom rug.", "Mimi 在臥室地毯旁發現一片花瓣。", "Mimi は寝室のラグのそばで花びらを見つけました。") },
      { suspectId: "milo", tag: "kitchen-door", clue: text("Milo heard the kettle from the kitchen doorway.", "Milo 在廚房門口聽見水壺聲。", "Milo はキッチンの入口でやかんの音を聞きました。") },
      { suspectId: "luna", tag: "hall-runner", clue: text("Luna's fur was caught on the little hallway runner.", "走廊的小地毯上勾到了一撮 Luna 的毛。", "廊下の小さなラグに Luna の毛が引っかかっていました。") },
      { suspectId: "oreo", tag: "dining-chair", clue: text("Oreo remembers a dining chair scraping across the floor.", "Oreo 記得餐椅刮過地板的聲音。", "Oreo は食卓の椅子が床をこする音を覚えています。") },
      { suspectId: "coco", tag: "workbench", clue: text("A dab of workshop grease was found on Coco's paw.", "Coco 的腳掌沾到了一點工作檯油漬。", "Coco の肉球には作業台の油が少し付いていました。") },
    ],
    victimArea: "evidence",
    victim: { name: text("Broken Flowerpot", "摔碎的花盆", "割れた植木鉢"), emoji: "🪴" },
    asset: "/assets/scenes/case-002-family-house.webp",
  }),
  makeCase({
    id: "case-003",
    caseNumber: 3,
    size: 7,
    count: 6,
    difficulty: "hard",
    theme: "library",
    columns: [1, 3, 2, 5, 4, 6],
    columnOrder: ["mimi", "luna", "milo", "coco", "oreo", "tiger"],
    directionCount: 3,
    lifestyle: [
      { suspectId: "mimi", tag: "reception-rug", clue: text("Mimi noticed a bent corner on the reception rug.", "Mimi 注意到接待區地毯翹起了一角。", "Mimi は受付のラグの角がめくれていることに気づきました。") },
      { suspectId: "milo", tag: "shelf-cart", clue: text("Milo returned a book to the cart beside the tall shelves.", "Milo 把書放回高書架旁的推車。", "Milo は背の高い本棚のそばのカートへ本を戻しました。") },
      { suspectId: "luna", tag: "reading-lamp", clue: text("Luna dozed beneath the warm reading lamp.", "Luna 在溫暖的閱讀燈下打盹。", "Luna は暖かな読書灯の下でうとうとしていました。") },
      { suspectId: "oreo", tag: "archive-key", clue: text("Oreo heard a tiny key turn near the archive collection.", "Oreo 聽見收藏書庫附近傳來鑰匙轉動聲。", "Oreo は収蔵書庫の近くで小さな鍵が回る音を聞きました。") },
      { suspectId: "coco", tag: "central-reading-table", clue: text("Coco left a bookmark beside the central reading table.", "Coco 在中央閱讀桌旁留下一枚書籤。", "Coco は中央の閲覧テーブルのそばにしおりを残しました。") },
    ],
    victimArea: "evidence",
    victim: { name: text("Rare Brass Bookmark", "珍貴的黃銅書籤", "貴重な真鍮のしおり"), emoji: "🔖" },
    asset: "/assets/scenes/case-003-library.webp",
  }),
];

export const getCaseV3 = (id: string) => casesV3.find((item) => item.id === id);
