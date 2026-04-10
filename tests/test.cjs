const { Builder, By, until } = require('selenium-webdriver');

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

(async function testFinwise() {
    let driver = await new Builder().forBrowser('chrome').build();

    try {
        await driver.get('http://localhost:5173');

        await driver.wait(until.elementLocated(By.tagName('body')), 5000);

        console.log("✅ Page Loaded Successfully");

        // ⏳ WAIT 5 seconds so you can see it
        await sleep(5000);

    } catch (err) {
        console.error("❌ Error:", err);
    } finally {
        await driver.quit();
    }
})();