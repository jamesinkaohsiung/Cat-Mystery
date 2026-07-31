import { expect,test } from "@playwright/test";
const sizes=[{width:1920,height:1080},{width:1440,height:900},{width:1366,height:768},{width:1024,height:768},{width:768,height:1024},{width:430,height:932},{width:390,height:844},{width:360,height:800}];
async function enterCase(page:import("@playwright/test").Page){
 await page.goto("/");
 await page.evaluate(()=>localStorage.clear());
 await page.reload();
 await page.getByRole("button",{name:/Begin Adventure/}).click();
 await page.getByRole("button",{name:/Easy/}).click();
 await expect(page.getByLabel("r0c1")).toBeVisible();
}
test("desktop scene placement, drag, notes, hint and reload",async({page})=>{
 await page.setViewportSize(sizes[0]);await enterCase(page);
 await page.getByRole("button",{name:/Mimi/}).first().click();await page.getByLabel("r0c1").click();await expect(page.locator('[data-scene-cell="r0c1"] img[alt="Mimi"]')).toBeVisible();
 await page.getByRole("button",{name:/Milo/}).first().click();await page.getByLabel("r1c2").click();await expect(page.locator('[data-scene-cell="r1c2"] img[alt="Milo"]')).toBeVisible();
 await page.getByRole("button",{name:/Luna/}).first().dragTo(page.getByLabel("r0c2"));await expect(page.locator('[data-scene-cell="r0c2"] img[alt="Luna"]')).toHaveCount(0);
 await page.locator('[data-scene-cell="r1c2"]').dragTo(page.locator("footer[data-suspect-tray]"));await expect(page.locator('[data-scene-cell="r1c2"] img[alt="Milo"]')).toHaveCount(0);
 await page.getByRole("button",{name:/Luna/}).first().click();await page.getByLabel("r4c4").click({button:"right"});
 await page.getByRole("button",{name:/Hint/}).click();
 await page.getByRole("button",{name:/Undo/}).click();await page.getByRole("button",{name:/Redo/}).click();
 await page.reload();await expect(page.locator('[data-scene-cell="r0c1"] img[alt="Mimi"]')).toBeVisible();
});
test("board and cell geometry stay fixed with zero, one, and all animals",async({page})=>{
 await page.setViewportSize({width:1440,height:900});await enterCase(page);
 const measure=()=>page.locator(".scene-board").evaluate(board=>({board:{width:board.getBoundingClientRect().width,height:board.getBoundingClientRect().height},cells:[...board.querySelectorAll("[data-scene-cell]")].map(cell=>({width:cell.getBoundingClientRect().width,height:cell.getBoundingClientRect().height}))}));
 const empty=await measure();
 await page.getByRole("button",{name:/Mimi/}).first().click();await page.getByLabel("r0c1").click();
 const one=await measure();
 for(const [animal,target] of [["Milo","r1c2"],["Luna","r2c3"],["Oreo","r3c4"],["Coco","r4c5"]] as const){await page.locator(".suspects-side button").filter({hasText:animal}).click();await page.getByLabel(target).click()}
 const all=await measure();
 expect(one).toEqual(empty);expect(all).toEqual(empty);
});
test("responsive layouts have no horizontal overflow and mobile tabs work",async({page})=>{
 for(const size of sizes){await page.setViewportSize(size);await page.goto("/");const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);expect(overflow,`${size.width}x${size.height}`).toBe(false)}
 await page.setViewportSize(sizes.at(-1)!);await enterCase(page);
 for(const tab of ["suspects","clues","notes","scene"]){await page.getByRole("button",{name:tab,exact:true}).click();await expect(page.getByRole("button",{name:tab,exact:true})).toHaveClass(/active/)}
 await page.getByRole("button",{name:"Zoom In"}).click();
 await page.getByRole("button",{name:"Reset View"}).click();
 await page.locator(".scene-board-wrap").evaluate(element=>{for(const [type,id,x] of [["pointerdown",11,100],["pointerdown",12,180],["pointermove",12,240],["pointermove",12,300]] as const)element.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:"touch",clientX:x,clientY:100,bubbles:true}))});
 await expect(page.locator(".scene-transform")).not.toHaveCSS("transform","matrix(1, 0, 0, 1, 0, 0)");
});
test("complete Case 001, reveal culprit, unlock Case 002, and switch scene language",async({page})=>{
 await page.setViewportSize({width:1440,height:900});await enterCase(page);
 for(const [cat,target] of [["Mimi","r0c1"],["Milo","r1c2"],["Luna","r2c3"],["Oreo","r3c4"],["Coco","r4c5"]] as const){await page.locator(".suspects-side button").filter({hasText:cat}).click();await page.getByLabel(target).click()}
 await page.getByRole("button",{name:/Check Placements/}).click();
 await expect(page.getByText(/Case closed! Mimi was the only/)).toBeVisible();
 await page.getByRole("main").getByRole("button",{name:"Home",exact:true}).click();await page.getByRole("button",{name:/Case Select/}).click();
 await expect(page.getByRole("button",{name:/The Midnight Crash/})).toBeEnabled();
 await page.getByLabel("Home",{exact:true}).click();await page.getByRole("button",{name:/Settings/}).click();
 await page.getByLabel("Language").selectOption("zh-TW");await expect(page.getByText("打造你的偵探館")).toBeVisible();
 await page.getByLabel("語言").selectOption("ja");await expect(page.getByText("探偵館をあなた好みに")).toBeVisible();
});
