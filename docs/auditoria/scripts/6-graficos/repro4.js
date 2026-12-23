const L = require('./lib');
(async () => {
  for (const N of [90, 40]) {
    const { browser, p } = await L.open({ N });
    await p.tap('#nav [data-v="hist"]'); for (let i = 0; i < 30; i++) await p.tap('[data-a="day"][data-v="-1"]');
    await p.tap('[data-a="summary"][data-v="day"]'); await p.waitForTimeout(600);
    console.log(N, await p.inputValue('#sheet textarea').then(s => s.replace(/\n+/g, ' | ')));
    const [dl] = await Promise.all([p.waitForEvent('download'), p.tap('#sheet [data-a="pdf"]')]);
    await dl.saveAs(process.argv[2] + '/past' + N + '.pdf');
    await browser.close();
  }
})();
