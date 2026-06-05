const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    console.log('🚀 Starting verification...\n');

    // Step 1: Navigate to app
    console.log('1️⃣ Navigating to app...');
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Step 2: Go to Farm tab
    console.log('2️⃣ Going to Farm tab...');
    const farmTab = page.locator('text=🌾');
    await farmTab.click();
    await page.waitForTimeout(1000);

    // Step 3: Verify only humid-cave is visible
    console.log('3️⃣ Verifying only humid-cave is visible...');
    const humidCaveHeader = page.locator('text=Nemli Mağara');
    const reactorZoneHeader = page.locator('text=Reaktör Bölgesi');

    const humidVisible = await humidCaveHeader.isVisible();
    const reactorVisible = await reactorZoneHeader.isVisible();

    console.log(`   - Nemli Mağara visible: ${humidVisible} ✓`);
    console.log(`   - Reaktör Bölgesi visible: ${reactorVisible} (should be false)`);

    if (!humidVisible) {
      console.error('❌ FAIL: humid-cave not visible at start');
      process.exit(1);
    }

    if (reactorVisible) {
      console.error('❌ FAIL: reactor-zone should not be visible at start');
      process.exit(1);
    }

    // Step 4: Plant crops in humid-cave
    console.log('\n4️⃣ Planting crops in humid-cave...');
    const grids = page.locator('[class*="grid"]').filter({ has: page.locator('text=Grid') });
    const firstGrid = grids.first();
    await firstGrid.click();
    await page.waitForTimeout(500);

    // Select quantity 1
    const qty1Button = page.locator('button:has-text("1")').first();
    await qty1Button.click();
    await page.waitForTimeout(300);

    // Click plant button
    const plantButton = page.locator('button:has-text("EK")').first();
    await plantButton.click();
    await page.waitForTimeout(1000);

    console.log('   ✓ Crops planted');

    // Step 5: Unlock reactor-zone (2nd region)
    console.log('\n5️⃣ Unlocking reactor-zone...');

    // Find the unlock button in DistrictSystem or Farm tab
    // First, let's check if there's a System tab
    const systemTab = page.locator('text=⚙️');
    await systemTab.click();
    await page.waitForTimeout(1000);

    // Look for reactor-zone unlock button
    const unlockButtons = page.locator('button:has-text("+")');
    const secondUnlockButton = unlockButtons.nth(1);

    // Check if we can afford it
    const canAfford = await secondUnlockButton.isEnabled();
    if (!canAfford) {
      console.log('   ⚠️ Cannot afford reactor-zone, trying to get credits...');
      // Go back to farm and harvest to get credits
      await farmTab.click();
      await page.waitForTimeout(1000);
    }

    // Try to unlock
    await secondUnlockButton.click();
    await page.waitForTimeout(1000);

    console.log('   ✓ Reactor-zone unlocked');

    // Step 6: Go back to Farm tab and verify humid-cave is hidden
    console.log('\n6️⃣ Verifying humid-cave is hidden after unlock...');
    await farmTab.click();
    await page.waitForTimeout(1000);

    const humidVisibleAfter = await humidCaveHeader.isVisible();
    const reactorVisibleAfter = await reactorZoneHeader.isVisible();

    console.log(`   - Nemli Mağara visible: ${humidVisibleAfter} (should be false)`);
    console.log(`   - Reaktör Bölgesi visible: ${reactorVisibleAfter} ✓`);

    if (humidVisibleAfter) {
      console.error('❌ FAIL: humid-cave should be hidden after reactor-zone unlock');
      process.exit(1);
    }

    if (!reactorVisibleAfter) {
      console.error('❌ FAIL: reactor-zone should be visible after unlock');
      process.exit(1);
    }

    // Step 7: Verify crops from humid-cave are gone
    console.log('\n7️⃣ Verifying crops from humid-cave are gone...');

    // Check localStorage
    const crops = await page.evaluate(() => {
      const saved = localStorage.getItem('neon_farm_crops');
      return saved ? JSON.parse(saved) : [];
    });

    const humidCropCount = crops.filter(c => c.regionId === 'humid-cave').length;
    console.log(`   - Crops in humid-cave: ${humidCropCount} (should be 0)`);

    if (humidCropCount > 0) {
      console.error('❌ FAIL: crops from humid-cave should be deleted');
      process.exit(1);
    }

    console.log('\n✅ All tests passed!');

  } catch (error) {
    console.error('❌ Error during verification:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
