// Newest first. Prepend one entry per release with a new, increasing version.
// Both the game and the offline worker read the version from this list.
self.PigReleases = [
  {
    version: '2.2.0',
    greeting: '今天换你写啦！',
    notes: [
      ['我们交换日记吧', '打开「手账 → 交换日记」，选好日期，写几句交给我。我会翻翻那天的小本子，马上回你一封信。'],
      ['两个人的同一天', '点小画就能翻到我那天的日记。你的文字和我的回信都只存在这台设备上，断网也能写哦。']
    ]
  },
  {
    version: '2.1.8',
    greeting: '主人，信到啦！',
    notes: [
      ['小窝有新鲜事，我来讲', '每次更新后，你一回小窝，我就来讲讲新变化。每封信只送一次哦。'],
      ['想再听一遍吗？', '点左上角的头像，再选「更新公告」。我把送过的信都收在那儿啦！']
    ]
  },
  {
    version: '2.1.7',
    greeting: '小窝的阳光回来啦！',
    notes: [['窗边又亮起来了', '我收起了上面的奶油色小帘子。现在从 iPhone 主屏幕进来，头像后面又能看见窗边的风景啦。']]
  },
  {
    version: '2.1.6',
    greeting: '试挂了一条小帘子',
    notes: [['给头像遮遮光', '我在 iPhone 主屏幕版的小窝上方挂了条奶油色小帘子，还给心愿留了位置。']]
  },
  {
    version: '2.1.5',
    greeting: '给小窝量量身高',
    notes: [['小窝有两种高度啦', '从 iPhone 主屏幕打开我，点左上角头像，就能选「铺满屏幕」或「兼容高度」。']]
  }
];
