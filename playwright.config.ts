import { defineConfig } from "@playwright/test";
export default defineConfig({
 testDir:"./tests/e2e",timeout:60_000,fullyParallel:false,
 use:{baseURL:"http://localhost:4173",trace:"retain-on-failure"},
 webServer:{command:"npx.cmd next dev -H localhost -p 4173",url:"http://localhost:4173",reuseExistingServer:true,timeout:120_000,stdout:"pipe",stderr:"pipe"},
 reporter:[["list"]],
});
