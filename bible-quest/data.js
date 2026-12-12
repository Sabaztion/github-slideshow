/* Verse Quest content.
 * Scripture quotations are from the King James Version (public domain).
 * "meaning", "think", "tryThis" are kid-friendly study notes, not Scripture.
 */
window.VQ_DATA = {
  /* The journey: 4 chapters, each a stretch of the path with 4 stops. */
  chapters: [
    { id: "c1", name: "Seed Valley", icon: "🌱", color: "#4cb85c", stops: ["s1", "s2", "s3", "s4"] },
    { id: "c2", name: "Brave Hearts Road", icon: "🛡️", color: "#f5a623", stops: ["s5", "s6", "s7", "s8"] },
    { id: "c3", name: "Promise Hills", icon: "⭐", color: "#4a90e2", stops: ["s9", "s10", "s11", "s12"] },
    { id: "c4", name: "Good News Mountain", icon: "🌅", color: "#9b59b6", stops: ["s13", "s14", "s15", "s16"] }
  ],

  verses: {
    "gen1-1": {
      ref: "Genesis 1:1",
      text: "In the beginning God created the heaven and the earth.",
      context: "This is the very first verse in the whole Bible. It begins the story of how God made everything.",
      words: [["beginning", "The very start of time"], ["created", "Made something brand new that wasn't there before"]],
      meaning: "Before anything else existed, God was there, and He made everything!",
      think: "What is your favorite thing that God made?",
      tryThis: "Go outside and find 5 things God created.",
      connect: ["John 1:1", "Hebrews 11:3"]
    },
    "1jn4-19": {
      ref: "1 John 4:19",
      text: "We love him, because he first loved us.",
      context: "The apostle John, one of Jesus' closest friends, wrote this in a letter to believers.",
      words: [["first", "Before we ever did"]],
      meaning: "We can love God because He loved us first.",
      think: "Who is someone who showed you love first?",
      tryThis: "Do something kind for someone before they ask.",
      connect: ["John 3:16", "Romans 5:8"]
    },
    "ps118-24": {
      ref: "Psalm 118:24",
      text: "This is the day which the LORD hath made; we will rejoice and be glad in it.",
      context: "Psalms is the Bible's song book. This song praises God for His goodness.",
      words: [["hath", "An old way to say \"has\""], ["rejoice", "Be very happy and celebrate"]],
      meaning: "Every day is a gift from God, so we can choose to be glad.",
      think: "What is one good thing about today?",
      tryThis: "Say this verse when you wake up tomorrow morning.",
      connect: ["Philippians 4:4", "Lamentations 3:22-23"]
    },
    "eph4-32": {
      ref: "Ephesians 4:32",
      text: "And be ye kind one to another, tenderhearted, forgiving one another, even as God for Christ's sake hath forgiven you.",
      context: "Paul wrote this letter to the church in the city of Ephesus to teach them how to live together.",
      words: [["tenderhearted", "Having a soft, caring heart"], ["forgiving", "Letting go of being mad at someone who hurt you"]],
      meaning: "Be kind and forgive others, because God forgave us.",
      think: "Is there someone you need to forgive?",
      tryThis: "Write a kind note to someone in your family.",
      connect: ["Colossians 3:13", "Matthew 6:14"]
    },
    "ps119-105": {
      ref: "Psalm 119:105",
      text: "Thy word is a lamp unto my feet, and a light unto my path.",
      context: "Psalm 119 is the longest chapter in the Bible (176 verses!) and it is all about God's Word.",
      words: [["lamp", "A light you carry in the dark"], ["path", "The way you walk"]],
      meaning: "God's Word shows us which way to go, like a flashlight in the dark.",
      think: "When do you need help knowing the right thing to do?",
      tryThis: "Turn off the lights and use a flashlight to walk across a room. That's what God's Word does for life!",
      connect: ["Psalm 119:11", "2 Timothy 3:16"]
    },
    "php4-13": {
      ref: "Philippians 4:13",
      text: "I can do all things through Christ which strengtheneth me.",
      context: "Paul wrote this while he was in prison. He learned to be content whether he had a lot or a little.",
      words: [["through", "With the help of"], ["strengtheneth", "Gives power and strength"]],
      meaning: "With Jesus helping us, we can face anything — good times and hard times.",
      think: "What is something hard you need Jesus' help with?",
      tryThis: "Next time something feels too hard, pray and say this verse.",
      connect: ["Isaiah 40:31", "2 Corinthians 12:9"]
    },
    "ps56-3": {
      ref: "Psalm 56:3",
      text: "What time I am afraid, I will trust in thee.",
      context: "David wrote this song when he was captured by the Philistines in the city of Gath.",
      words: [["what time", "Whenever"], ["trust", "Count on someone completely"]],
      meaning: "When I feel scared, I can choose to trust God.",
      think: "What makes you feel afraid sometimes?",
      tryThis: "Make a hand signal for this verse to use when you feel scared.",
      connect: ["Joshua 1:9", "Isaiah 41:10"]
    },
    "pro3-5": {
      ref: "Proverbs 3:5",
      text: "Trust in the LORD with all thine heart; and lean not unto thine own understanding.",
      context: "Proverbs is a book of wise sayings. Many were written by King Solomon, the wisest king.",
      words: [["lean", "Rest your weight on something"], ["understanding", "What you think you know"]],
      meaning: "Trust God completely, even more than your own ideas.",
      think: "Why is God's wisdom better than ours?",
      tryThis: "Lean on a wall, then lean on nothing. Which one holds you up?",
      connect: ["Proverbs 3:6", "Psalm 37:5"]
    },
    "jhn3-16": {
      ref: "John 3:16",
      text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
      context: "Jesus said this to Nicodemus, a teacher who came to talk with Him at night.",
      words: [["begotten", "Jesus is God's one and only Son"], ["whosoever", "Anyone at all"], ["perish", "Be lost forever"], ["everlasting", "Never ending"]],
      meaning: "God loves everyone so much that He sent Jesus, so anyone who believes in Him can live with God forever.",
      think: "How does it feel to know God loves the whole world — including you?",
      tryThis: "Put your own name in place of \"the world\" and say the verse.",
      connect: ["Romans 5:8", "1 John 4:9"]
    },
    "jos1-9": {
      ref: "Joshua 1:9",
      text: "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.",
      context: "God spoke these words to Joshua after Moses died, when Joshua became the new leader of Israel.",
      words: [["courage", "Being brave even when you're scared"], ["dismayed", "Very upset or discouraged"], ["whithersoever", "Wherever"]],
      meaning: "Be brave! God is with you everywhere you go.",
      think: "Where do you need to remember that God is with you?",
      tryThis: "Name 3 places you go each week. God is there too!",
      connect: ["Deuteronomy 31:6", "Psalm 56:3"]
    },
    "ps23-1": {
      ref: "Psalm 23:1",
      text: "The LORD is my shepherd; I shall not want.",
      context: "David wrote this psalm. He was a shepherd boy before he became king!",
      words: [["shepherd", "Someone who protects and cares for sheep"], ["want", "Be missing what you need"]],
      meaning: "God takes care of me like a good shepherd takes care of his sheep.",
      think: "What are some ways a shepherd cares for sheep?",
      tryThis: "Draw a shepherd with sheep and write this verse under it.",
      connect: ["John 10:11", "Philippians 4:19"]
    },
    "rom3-23": {
      ref: "Romans 3:23",
      text: "For all have sinned, and come short of the glory of God;",
      context: "Paul wrote this letter to Christians living in Rome, explaining the good news about Jesus.",
      words: [["sinned", "Did wrong things against God"], ["glory", "God's perfect goodness"]],
      meaning: "Everyone has done wrong things, so everyone needs Jesus.",
      think: "Why do we all need a Savior?",
      tryThis: "Learn Romans 6:23 next — it tells the rest of the good news!",
      connect: ["Romans 6:23", "1 John 1:9"]
    },
    "mat22-37": {
      ref: "Matthew 22:37",
      text: "Jesus said unto him, Thou shalt love the Lord thy God with all thy heart, and with all thy soul, and with all thy mind.",
      context: "A teacher of the law asked Jesus which commandment was the greatest. This was Jesus' answer.",
      words: [["shalt", "An old way to say \"shall\" or \"will\""], ["soul", "The real, inside you"]],
      meaning: "The most important thing is to love God with everything you are.",
      think: "How can you love God with your mind?",
      tryThis: "Point to your heart, then your chest, then your head as you say the verse.",
      connect: ["Deuteronomy 6:5", "Matthew 22:39"]
    },
    "gal5-22": {
      ref: "Galatians 5:22-23",
      text: "But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith, Meekness, temperance: against such there is no law.",
      context: "Paul wrote to the churches in Galatia about how God's Spirit changes the way we live.",
      words: [["longsuffering", "Patience"], ["meekness", "Gentle strength"], ["temperance", "Self-control"]],
      meaning: "When God's Spirit lives in us, He grows good things in our lives, like fruit on a tree.",
      think: "Which fruit of the Spirit do you want to grow most?",
      tryThis: "Count the 9 fruits on your fingers (use one finger twice!).",
      connect: ["John 15:5", "Colossians 3:12"]
    },
    "isa40-31": {
      ref: "Isaiah 40:31",
      text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.",
      context: "The prophet Isaiah wrote these words to encourage God's people when they felt tired and weak.",
      words: [["renew", "Make new again"], ["weary", "Very tired"], ["faint", "Become too weak to go on"]],
      meaning: "When we trust and wait on God, He gives us fresh strength.",
      think: "When do you feel tired or weak?",
      tryThis: "Flap like an eagle, run in place, then walk while saying the verse!",
      connect: ["Philippians 4:13", "Psalm 27:14"]
    },
    "2ti3-16": {
      ref: "2 Timothy 3:16",
      text: "All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness:",
      context: "Paul wrote this letter to Timothy, a young man who helped him teach about Jesus.",
      words: [["inspiration", "Breathed out by God"], ["doctrine", "Teaching about what is true"], ["reproof", "Showing what is wrong"], ["righteousness", "Living the right way"]],
      meaning: "The whole Bible comes from God and helps us learn, grow, and live right.",
      think: "Why is it important that the Bible comes from God?",
      tryThis: "Tell someone one thing you learned from the Bible this week.",
      connect: ["Psalm 119:105", "Hebrews 4:12"]
    }
  },

  /* Journey stops: each pairs a Bible story (read in your own Bible, then
     answer one question) with a verse to memorize. "link" explains the pairing. */
  stories: [
    { id: "s1", icon: "🌍", title: "God Makes Everything", ref: "Genesis 1", verse: "gen1-1",
      link: "God created everything, and this verse is the very first sentence of the story!",
      q: "What did God make on the very first day?", a: "Light", opts: ["Light", "Animals", "People"] },
    { id: "s2", icon: "🌈", title: "Noah and the Big Boat", ref: "Genesis 6–9", verse: "pro3-5",
      link: "Building a giant boat on dry land didn't seem to make sense, but Noah trusted God instead of his own understanding.",
      q: "What sign did God put in the sky?", a: "A rainbow", opts: ["A star", "A rainbow", "The moon"] },
    { id: "s3", icon: "✨", title: "God's Promise to Abram", ref: "Genesis 15", verse: "isa40-31",
      link: "Abram waited many years for God's promise to come true. Those who wait on the LORD get new strength!",
      q: "God told Abram to look up and count what?", a: "The stars", opts: ["The clouds", "The birds", "The stars"] },
    { id: "s4", icon: "🧥", title: "Joseph's Special Coat", ref: "Genesis 37", verse: "gal5-22",
      link: "Joseph went through many hard years. God grew patience and goodness in him, like fruit on a tree.",
      q: "Who gave Joseph his special coat?", a: "His father", opts: ["His brothers", "His father", "A king"] },
    { id: "s5", icon: "🧺", title: "Baby Moses", ref: "Exodus 2", verse: "ps23-1",
      link: "God watched over baby Moses like a good shepherd watches over his sheep.",
      q: "Where was baby Moses hidden?", a: "In a basket by the river", opts: ["In a cave", "In a basket by the river", "In a tent"] },
    { id: "s6", icon: "🌊", title: "Crossing the Red Sea", ref: "Exodus 14", verse: "ps118-24",
      link: "After God brought His people safely through the sea, they sang and celebrated what He had done!",
      q: "What did God open up so His people could cross?", a: "The Red Sea", opts: ["A mountain", "The Red Sea", "A big gate"] },
    { id: "s7", icon: "🎺", title: "The Walls of Jericho", ref: "Joshua 6", verse: "ps119-105",
      link: "Israel followed God's instructions exactly, even when they seemed strange. God's Word lights the way!",
      q: "How many days did Israel march around Jericho?", a: "Seven", opts: ["Three", "Seven", "Forty"] },
    { id: "s8", icon: "🪨", title: "David and Goliath", ref: "1 Samuel 17", verse: "jos1-9",
      link: "David could be brave against a giant because he knew the LORD was with him.",
      q: "How many smooth stones did David pick up?", a: "Five", opts: ["One", "Five", "Ten"] },
    { id: "s9", icon: "🦁", title: "Daniel and the Lions", ref: "Daniel 6", verse: "mat22-37",
      link: "Daniel loved God with all his heart and kept praying to Him, even when the law said not to.",
      q: "Who shut the lions' mouths?", a: "An angel God sent", opts: ["The king", "An angel God sent", "Daniel's friends"] },
    { id: "s10", icon: "🐋", title: "Jonah and the Great Fish", ref: "Jonah 1–2", verse: "rom3-23",
      link: "Jonah ran away from God. All of us do wrong things, and we all need God's forgiveness.",
      q: "What swallowed Jonah?", a: "A great fish", opts: ["A great fish", "A lion", "A whirlpool"] },
    { id: "s11", icon: "⭐", title: "Jesus Is Born", ref: "Luke 2", verse: "1jn4-19",
      link: "God showed His love first by sending baby Jesus.",
      q: "Where was baby Jesus laid?", a: "In a manger", opts: ["In a palace", "In a manger", "In a boat"] },
    { id: "s12", icon: "🍞", title: "Jesus Feeds 5,000", ref: "John 6", verse: "php4-13",
      link: "A boy gave Jesus his small lunch, and Jesus did something amazing with it. Christ gives us strength to do what we can't do alone.",
      q: "What did the boy have?", a: "Five loaves and two fish", opts: ["Two loaves and five fish", "Five loaves and two fish", "Ten apples"] },
    { id: "s13", icon: "🤕", title: "The Good Samaritan", ref: "Luke 10", verse: "eph4-32",
      link: "The Samaritan was kind to a hurt stranger. Be kind one to another!",
      q: "Who stopped to help the hurt man?", a: "A Samaritan", opts: ["A priest", "A Samaritan", "A soldier"] },
    { id: "s14", icon: "⛵", title: "Jesus Calms the Storm", ref: "Mark 4", verse: "ps56-3",
      link: "The disciples were scared in the storm. When we're afraid, we can trust Jesus too.",
      q: "What did Jesus say to the sea?", a: "Peace, be still", opts: ["Go away", "Peace, be still", "Be louder"] },
    { id: "s15", icon: "🌅", title: "Jesus Is Alive!", ref: "Matthew 28", verse: "jhn3-16",
      link: "Jesus died and rose again, so whoever believes in Him can have everlasting life.",
      q: "What did the angel say about Jesus?", a: "He is risen", opts: ["He is sleeping", "He is risen", "He went fishing"] },
    { id: "s16", icon: "📜", title: "Timothy Learns God's Word", ref: "2 Timothy 3:14-17", verse: "2ti3-16",
      link: "Timothy learned the Scriptures when he was a kid, just like you! All Scripture comes from God.",
      q: "Since when had Timothy known the holy scriptures?", a: "Since he was a child", opts: ["Since he was a child", "Since he became a king", "Since last week"] }
  ],

  ranks: [
    { xp: 0, name: "Seedling", icon: "🌱" },
    { xp: 100, name: "Sprout", icon: "🌿" },
    { xp: 300, name: "Sapling", icon: "🌳" },
    { xp: 600, name: "Lamp Lighter", icon: "🏮" },
    { xp: 1000, name: "Shepherd", icon: "🐑" },
    { xp: 1600, name: "Mighty Oak", icon: "🌲" },
    { xp: 2400, name: "Eagle Soarer", icon: "🦅" },
    { xp: 3500, name: "Word Champion", icon: "👑" }
  ],

  badges: [
    { id: "first", icon: "🎉", name: "First Step", desc: "Finish your first challenge" },
    { id: "master1", icon: "🧠", name: "Memory Maker", desc: "Master your first verse" },
    { id: "master5", icon: "📜", name: "Scroll Keeper", desc: "Master 5 verses" },
    { id: "world", icon: "🗺️", name: "World Explorer", desc: "Master every verse in a world" },
    { id: "perfect", icon: "💎", name: "Perfect!", desc: "Get 3 stars with no mistakes" },
    { id: "streak3", icon: "🔥", name: "On Fire", desc: "Practice 3 days in a row" },
    { id: "streak7", icon: "☄️", name: "Unstoppable", desc: "Practice 7 days in a row" },
    { id: "review", icon: "🔁", name: "Remember-er", desc: "Finish 5 daily reviews" },
    { id: "reader5", icon: "📖", name: "Story Seeker", desc: "Read 5 stories on the journey" },
    { id: "reader15", icon: "🏆", name: "Whole Story", desc: "Read every story on the journey" },
    { id: "study5", icon: "🔍", name: "Deep Diver", desc: "Open Deep Study 5 times" },
    { id: "custom", icon: "✍️", name: "From My Bible", desc: "Add a verse from your own Bible" }
  ]
};
