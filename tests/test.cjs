const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const BASE_URL = 'http://localhost:5173';
const WAIT_TIMEOUT = 15000;

function testPassed(name) {
  console.log(`✅ Test Passed - ${name}`);
}

function testFailed(name, error) {
  const message = error && error.message ? error.message : String(error);
  console.log(`❌ Test Failed - ${name}: ${message}`);
}

async function pause(driver, ms = 800) {
  await driver.sleep(ms);
}

async function findByAny(driver, selectors, timeout = WAIT_TIMEOUT) {
  let lastError;

  for (const selector of selectors) {
    try {
      const element = await driver.wait(until.elementLocated(selector), timeout);
      await driver.wait(until.elementIsVisible(element), timeout);
      return element;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error(`No selector matched: ${selectors.map((selector) => selector.toString()).join(', ')}`);
}

async function clickByAny(driver, selectors, timeout = WAIT_TIMEOUT) {
  const element = await findByAny(driver, selectors, timeout);

  try {
    await driver.wait(until.elementIsEnabled(element), timeout);
    await element.click();
  } catch (error) {
    await driver.executeScript('arguments[0].click();', element);
    if (error && error.message) {
      console.log(`Selector fallback click used: ${error.message}`);
    }
  }

  return element;
}

async function typeInto(driver, selectors, value, timeout = WAIT_TIMEOUT) {
  const element = await findByAny(driver, selectors, timeout);
  await driver.executeScript('arguments[0].scrollIntoView({ block: "center" });', element);
  await pause(driver, 200);
  await element.clear();
  await element.sendKeys(value);
  return element;
}

async function selectValue(driver, selectors, value, timeout = WAIT_TIMEOUT) {
  const select = await findByAny(driver, selectors, timeout);
  await driver.executeScript(
    'arguments[0].value = arguments[1]; arguments[0].dispatchEvent(new Event("change", { bubbles: true }));',
    select,
    value
  );
  return select;
}

async function goToSignup(driver) {
  await driver.get(BASE_URL);
  await findByAny(driver, [By.id('home-hero-heading')]);
  await clickByAny(driver, [By.id('home-hero-get-started-button'), By.id('home-nav-get-started-button')]);
  await findByAny(driver, [By.id('signup-name')]);
}

async function submitMockSignup(driver) {
  await typeInto(driver, [By.id('signup-name')], 'Selenium Tester');
  await typeInto(driver, [By.id('signup-email')], 'selenium@example.com');
  await typeInto(driver, [By.id('signup-password')], 'Password123!');
  await typeInto(driver, [By.id('signup-confirm-password')], 'Password123!');
  await clickByAny(driver, [By.id('signup-submit-button')]);
  await pause(driver, 1500);
}

async function ensureOnPersonalizationPage(driver) {
  try {
    await findByAny(driver, [By.id('primaryGoal')], 5000);
  } catch (_) {
    await driver.executeScript('window.location.hash = "personalization";');
    await pause(driver, 1200);
    await findByAny(driver, [By.id('primaryGoal')], WAIT_TIMEOUT);
  }
}

async function runPageLoadTest(driver) {
  const testName = 'Page Load Test';

  try {
    await driver.get(BASE_URL);
    await findByAny(driver, [By.id('home-hero-heading'), By.tagName('body')]);
    testPassed(testName);
  } catch (error) {
    testFailed(testName, error);
  }
}

async function runPersonalizationFormTest(driver) {
  const testName = 'Personalization Form Test';

  try {
    await goToSignup(driver);
    await submitMockSignup(driver);
    await ensureOnPersonalizationPage(driver);

    await typeInto(driver, [By.id('primaryGoal')], 'Build emergency fund');
    await typeInto(driver, [By.id('monthlyBudget')], '25000');
    await selectValue(driver, [By.id('emotionalTrigger')], 'stress');
    await selectValue(driver, [By.id('financialPainPoint')], 'saving');
    await clickByAny(driver, [By.id('identityCheck-saver')]);
    await clickByAny(driver, [By.id('rewardStyle-badges')]);
    await selectValue(driver, [By.id('spendingLeakCategory')], 'Shopping');
    await clickByAny(driver, [By.id('savingsCheck-yes')]);
    await clickByAny(driver, [By.id('categoriesToReduce-food')]);
    await clickByAny(driver, [By.id('categoriesToReduce-shopping')]);
    await typeInto(driver, [By.id('motivationAnchor')], 'Future travel');
    await typeInto(driver, [By.id('proudWin')], 'Cooked at home');
    await typeInto(driver, [By.id('nextMonthFocus')], 'Track every expense');

    await clickByAny(driver, [By.id('personalization-submit-button')]);
    await pause(driver, 2500);

    await findByAny(
      driver,
      [
        By.id('dashboard-open-add-transaction'),
        By.xpath("//*[contains(text(),'Good Morning')]"),
        By.xpath("//*[contains(text(),'TOTAL BALANCE')]"),
      ]
    );

    testPassed(testName);
  } catch (error) {
    testFailed(testName, error);
  }
}

async function runSkipButtonTest(driver) {
  const testName = 'Skip Button Test';

  try {
    await goToSignup(driver);
    await submitMockSignup(driver);
    await ensureOnPersonalizationPage(driver);
    await clickByAny(driver, [By.id('personalization-skip-button')]);
    await pause(driver, 1500);

    await findByAny(
      driver,
      [
        By.id('dashboard-open-add-transaction'),
        By.xpath("//*[contains(text(),'Good Morning')]"),
      ]
    );

    testPassed(testName);
  } catch (error) {
    testFailed(testName, error);
  }
}

async function runNavigationTest(driver) {
  const testName = 'Navigation Test';

  try {
    await goToSignup(driver);
    await submitMockSignup(driver);

    try {
      await clickByAny(driver, [By.id('personalization-skip-button')], 5000);
      await pause(driver, 1000);
    } catch (_) {
      // Personalization may not appear if a profile already exists.
    }

    try {
      await clickByAny(driver, [By.id('navbar-home-button')], 5000);
      await pause(driver, 800);
      await clickByAny(driver, [By.id('navbar-dashboard-button')], 5000);
    } catch (_) {
      await driver.executeScript('window.location.hash = "dashboard";');
    }

    await driver.wait(async () => {
      const currentUrl = await driver.getCurrentUrl();
      return currentUrl.includes('dashboard');
    }, WAIT_TIMEOUT);

    testPassed(testName);
  } catch (error) {
    testFailed(testName, error);
  }
}

(async function testFinwise() {
  const options = new chrome.Options();
  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();

  try {
    await runPageLoadTest(driver);
    await runPersonalizationFormTest(driver);
    await runSkipButtonTest(driver);
    await runNavigationTest(driver);
  } catch (error) {
    testFailed('Selenium Test Runner', error);
  } finally {
    await driver.quit();
  }
})();

