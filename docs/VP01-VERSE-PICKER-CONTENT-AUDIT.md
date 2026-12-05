# VP01 — Verse picker content audit and proposed master table

**CURRENT (December 5, 2026 US Eastern): REVIEW CANDIDATE / DOCUMENTATION ONLY.** Owner merged [roadmap #287](https://github.com/andydoane/biblozoo/pull/287) at [`859daecfca31a237679c0a7466e4794ce0bedc35`](https://github.com/andydoane/biblozoo/commit/859daecfca31a237679c0a7466e4794ce0bedc35); exact [post-merge Actions #47532227481](https://github.com/andydoane/biblozoo/actions/runs/47532227481) SUCCESS. Owner explicitly requested VP01. No open ios-prep PR at initial inspection. All content in the master table is proposed, not approved or implemented. No application data, publication flags, code, tests, audio, images, cache, native packaging, or release settings changed. No physical test required.

## 1. Source inventory and audit method

Pinned to the merge SHA above. Read the actual [verse catalog](https://github.com/andydoane/biblozoo/blob/859daecfca31a237679c0a7466e4794ce0bedc35/verse_data/verse_list.json), directory listing and all 124 individual JSON files in batches through the GitHub connector. Reviewed stored `verseText`, `meaning`, and full `reflection` (recall and meaning questions, choices, answers and application prompt) for every ID, including the unpublished verse. Computed word counts from each actual stored text as it was retrieved. All 124 listed IDs are unique, all 124 individual JSON filenames present, no extra individual verse JSONs, 124/124 internal IDs match filenames, all translations BSB, 123 explicitly published true, one explicitly false. No inaccessible verse JSONs or missing text/meaning/reflection observed. References in the table are exact stored labels; they are not a claim of complete verse ranges or an independent edition comparison.

Count rule: Unicode letters/numbers with internal apostrophes (straight or curly) or ordinary/nonbreaking hyphen retained inside the same word; standalone punctuation and em/en dashes are separators. Regex used: `/[\\p{L}\\p{N}]+(?:['’\\u002D\\u2010\\u2011][\\p{L}\\p{N}]+)*/gu`. Thus “God’s” and “ever-present” are one each; “You—majestic” is two, a standalone em dash zero. Count stored excerpt only, never reference/translation or echo parts. Tier 1 = 1–15 words / #a7cb6f; tier 2 = 16–25 / #ffc751; tier 3 = 26+ / #ff5a51. Labels/numbers here are reviewer aids only; child UI displays bars + word count. This rule corrects prior whitespace-count estimates for e.g. John 14:16 (22, not 23), Genesis 50:20 (29, not 28), and Psalm 98:4 (20, not 21). No runtime helper created in VP01.

Cross-checked candidate table against the full catalog excluding the explicitly unpublished ID, uniqueness, one to three distinct known tags per row, all six starter IDs and computed aggregate coverage using JS. Counts were computed from the source at read time and transcribed into this review table; a second independent source-to-table automated count/ref comparison is not claimed (VP02 must validate it). No external Bible text lookup or translation/audio comparison; existing content is preserved exactly, not silently expanded or corrected.

## 2. Master table (123 published verses)

Sorted by reference for review. Each ID links to its current data file. Proposed summaries are intentionally brief, child-friendly paraphrases, not quotations or replacements for Scripture/Meaning/reflection. Topic IDs are literal proposed metadata values; membership is nonexclusive. Every summary and topic is subject to owner approval.

| Reference | Verse ID | Words | Tier | Proposed summary | Topic IDs |
| --- | --- | ---: | ---: | --- | --- |
| 1 Chronicles 16:8 | [`1_chronicles_16_8`](../verse_data/1_chronicles_16_8.json) | 16 | 2 | Thank God and tell others about what He has done. | prayer_praise |
| 1 Corinthians 3:16 | [`1_corinthians_3_16`](../verse_data/1_corinthians_3_16.json) | 17 | 2 | God's Spirit lives in His people together. | holy_spirit |
| 1 Corinthians 11:26 | [`1_corinthians_11_26`](../verse_data/1_corinthians_11_26.json) | 20 | 2 | The Lord's Supper proclaims Jesus' death until He returns. | jesus, forgiveness_salvation |
| 1 Corinthians 15:3-4 | [`1_corinthians_15_3_4`](../verse_data/1_corinthians_15_3_4.json) | 21 | 2 | Jesus died for our sins and rose on the third day. | jesus, forgiveness_salvation, gods_word_promises |
| 1 Corinthians 15:22 | [`1_corinthians_15_22`](../verse_data/1_corinthians_15_22.json) | 14 | 1 | Death came through Adam, but Christ brings life. | forgiveness_salvation, jesus |
| 1 John 3:5 | [`1_john_3_5`](../verse_data/1_john_3_5.json) | 17 | 2 | Jesus never sinned and came to take away our sins. | jesus, forgiveness_salvation |
| 1 Peter 5:7 | [`1_peter_5_7`](../verse_data/1_peter_5_7.json) | 11 | 1 | Give God your worries because He cares for you. | courage_comfort, faith_trust, prayer_praise |
| 1 Samuel 16:7 | [`1_samuel_16_7`](../verse_data/1_samuel_16_7.json) | 20 | 2 | People see outward appearances, but God sees our hearts. | who_god_is, wise_choices |
| 1 Timothy 1:15 | [`1_timothy_1_15`](../verse_data/1_timothy_1_15.json) | 24 | 2 | Jesus came into the world to save sinners. | jesus, forgiveness_salvation |
| 1 Timothy 2:5 | [`1_timothy_2_5`](../verse_data/1_timothy_2_5.json) | 18 | 2 | Jesus is the one who brings us to God. | jesus, forgiveness_salvation |
| 2 Corinthians 5:17 | [`2_corinthians_5_17`](../verse_data/2_corinthians_5_17.json) | 21 | 2 | In Christ, we become a new creation. | forgiveness_salvation, jesus |
| 2 Corinthians 12:9 | [`2_corinthians_12_9`](../verse_data/2_corinthians_12_9.json) | 18 | 2 | God's grace is enough, and His power helps us in weakness. | courage_comfort, faith_trust |
| 2 Timothy 1:7 | [`2_timothy_1_7`](../verse_data/2_timothy_1_7.json) | 16 | 2 | God gives us power, love, and self-control instead of fear. | courage_comfort, holy_spirit, wise_choices |
| 2 Timothy 3:16-17 | [`2_timothy_3_16_17`](../verse_data/2_timothy_3_16_17.json) | 33 | 3 | God's Word teaches us how to live and do good. | gods_word_promises, wise_choices |
| Acts 1:8 | [`acts_1_8`](../verse_data/acts_1_8.json) | 33 | 3 | The Holy Spirit empowers us to tell others about Jesus. | holy_spirit, jesus |
| Acts 2:38-39 | [`acts_2_38_39`](../verse_data/acts_2_38_39.json) | 24 | 2 | God promises the gift of His Spirit, including to children. | holy_spirit, gods_word_promises |
| Acts 4:31 | [`acts_4_31`](../verse_data/acts_4_31.json) | 16 | 2 | The Holy Spirit gives God's people courage to share His Word. | holy_spirit, courage_comfort |
| Acts 5:29 | [`acts_5_29`](../verse_data/acts_5_29.json) | 14 | 1 | Obey God above anyone who tells you to disobey Him. | wise_choices, courage_comfort |
| Acts 16:31 | [`acts_16_31`](../verse_data/acts_16_31.json) | 16 | 2 | Anyone who believes in Jesus can be saved. | forgiveness_salvation, faith_trust |
| Daniel 2:44 | [`daniel_2_44`](../verse_data/daniel_2_44.json) | 20 | 2 | God's kingdom will never be destroyed. | gods_kingdom |
| Deuteronomy 5:15 | [`deuteronomy_5_15`](../verse_data/deuteronomy_5_15.json) | 30 | 3 | Remember how God rescued His people from slavery in Egypt. | who_god_is, faith_trust |
| Deuteronomy 6:5 | [`deuteronomy_6_5`](../verse_data/deuteronomy_6_5.json) | 22 | 2 | Love God with all your heart, soul, and strength. | love_kindness, wise_choices |
| Deuteronomy 10:17 | [`deuteronomy_10_17`](../verse_data/deuteronomy_10_17.json) | 19 | 2 | God is great, mighty, and Lord over all. | who_god_is, gods_kingdom |
| Ephesians 2:8-9 | [`ephesians_2_8_9`](../verse_data/ephesians_2_8_9.json) | 31 | 3 | God saves us by grace through faith, not our good deeds. | forgiveness_salvation, faith_trust |
| Ephesians 3:20 | [`ephesians_3_20`](../verse_data/ephesians_3_20.json) | 26 | 3 | God can do more than we could ask or imagine. | who_god_is, prayer_praise |
| Exodus 15:11 | [`exodus_15_11`](../verse_data/exodus_15_11.json) | 21 | 2 | No one is like God in holiness and power. | who_god_is, prayer_praise |
| Galatians 2:20 | [`galatians_2_20`](../verse_data/galatians_2_20.json) | 16 | 2 | Christ lives in us and gives us new life. | jesus, forgiveness_salvation |
| Galatians 3:13 | [`galatians_3_13`](../verse_data/galatians_3_13.json) | 28 | 3 | Jesus took sin's curse to rescue us. | forgiveness_salvation, jesus |
| Galatians 5:22-23 | [`galatians_5_22_23`](../verse_data/galatians_5_22_23.json) | 17 | 2 | The Holy Spirit grows good qualities in God's people. | holy_spirit, love_kindness, wise_choices |
| Genesis 1:1 | [`genesis_1_1`](../verse_data/genesis_1_1.json) | 10 | 1 | God created everything. | gods_creation, who_god_is |
| Genesis 1:27 | [`genesis_1_27`](../verse_data/genesis_1_27.json) | 22 | 2 | God made people in His own image. | gods_creation, love_kindness |
| Genesis 50:20 | [`genesis_50_20`](../verse_data/genesis_50_20.json) | 29 | 3 | God used what was meant for evil to save lives. | faith_trust, who_god_is |
| Hebrews 10:19 | [`hebrews_10_19`](../verse_data/hebrews_10_19.json) | 17 | 2 | Because Jesus died for us, we can come near to God. | forgiveness_salvation, jesus, prayer_praise |
| Hebrews 11:6 | [`hebrews_11_6`](../verse_data/hebrews_11_6.json) | 28 | 3 | Faith in God is necessary to please Him. | faith_trust |
| Hebrews 11:30 | [`hebrews_11_30`](../verse_data/hebrews_11_30.json) | 17 | 2 | Jericho's walls fell when God's people trusted Him. | faith_trust, gods_word_promises |
| Hebrews 13:3 | [`hebrews_13_3`](../verse_data/hebrews_13_3.json) | 23 | 2 | Remember and care for people in prison or suffering mistreatment. | love_kindness |
| Isaiah 1:18 | [`isaiah_1_18`](../verse_data/isaiah_1_18.json) | 25 | 2 | God can wash away even the deepest stains of sin. | forgiveness_salvation |
| Isaiah 26:3 | [`isaiah_26_3`](../verse_data/isaiah_26_3.json) | 15 | 1 | God gives peace to those who trust Him. | faith_trust, courage_comfort |
| Isaiah 41:10 | [`isaiah_41_10`](../verse_data/isaiah_41_10.json) | 35 | 3 | God is with us and gives us strength and help. | courage_comfort, faith_trust |
| Isaiah 45:5 | [`isaiah_45_5`](../verse_data/isaiah_45_5.json) | 15 | 1 | The Lord is the only true God. | who_god_is |
| Isaiah 46:9-10 | [`isaiah_46_9_10`](../verse_data/isaiah_46_9_10.json) | 25 | 2 | God knows the future, and no one is like Him. | who_god_is, faith_trust |
| James 5:13 | [`james_5_13`](../verse_data/james_5_13.json) | 16 | 2 | Pray when hurting and praise God when joyful. | prayer_praise, courage_comfort |
| Jeremiah 32:27 | [`jeremiah_32_27`](../verse_data/jeremiah_32_27.json) | 16 | 2 | Nothing is too difficult for God. | who_god_is, faith_trust |
| John 1:12 | [`john_1_12`](../verse_data/john_1_12.json) | 23 | 2 | Those who believe in Jesus become God's children. | forgiveness_salvation, jesus, faith_trust |
| John 1:14 | [`john_1_14`](../verse_data/john_1_14.json) | 31 | 3 | God's Son became human and lived among us. | jesus |
| John 3:3 | [`john_3_3`](../verse_data/john_3_3.json) | 20 | 2 | We need new spiritual life to enter God's kingdom. | forgiveness_salvation, gods_kingdom, holy_spirit |
| John 3:14-15 | [`john_3_14_15`](../verse_data/john_3_14_15.json) | 29 | 3 | Jesus was lifted up so believers could have eternal life. | jesus, forgiveness_salvation, faith_trust |
| John 3:16 | [`john_3_16`](../verse_data/john_3_16.json) | 27 | 3 | God loves us and gives believers eternal life through Jesus. | jesus, forgiveness_salvation, love_kindness |
| John 5:39 | [`john_5_39`](../verse_data/john_5_39.json) | 24 | 2 | The Scriptures point us to Jesus. | gods_word_promises, jesus |
| John 6:35 | [`john_6_35`](../verse_data/john_6_35.json) | 23 | 2 | Jesus is the bread of life for those who believe. | jesus, forgiveness_salvation |
| John 11:25 | [`john_11_25`](../verse_data/john_11_25.json) | 21 | 2 | Jesus promises life beyond death to those who believe. | jesus, forgiveness_salvation, courage_comfort |
| John 13:34 | [`john_13_34`](../verse_data/john_13_34.json) | 21 | 2 | Love others the way Jesus loves us. | love_kindness, wise_choices, jesus |
| John 14:6 | [`john_14_6`](../verse_data/john_14_6.json) | 21 | 2 | Jesus is the only way to God the Father. | jesus, forgiveness_salvation |
| John 14:16 | [`john_14_16`](../verse_data/john_14_16.json) | 22 | 2 | Jesus promises the Holy Spirit will be with us forever. | holy_spirit, gods_word_promises, jesus |
| John 15:13 | [`john_15_13`](../verse_data/john_15_13.json) | 16 | 2 | The greatest love puts others before our own lives. | love_kindness, jesus |
| John 16:33 | [`john_16_33`](../verse_data/john_16_33.json) | 29 | 3 | Jesus gives us peace and courage even in trouble. | courage_comfort, jesus |
| John 20:31 | [`john_20_31`](../verse_data/john_20_31.json) | 29 | 3 | John wrote so we would believe in Jesus and have life. | gods_word_promises, jesus, forgiveness_salvation |
| Joshua 1:9 | [`joshua_1_9`](../verse_data/joshua_1_9.json) | 29 | 3 | God is with us, so we can be brave. | courage_comfort, faith_trust |
| Joshua 21:45 | [`joshua_21_45`](../verse_data/joshua_21_45.json) | 18 | 2 | God kept every promise He made to Israel. | gods_word_promises, faith_trust |
| Lamentations 3:22 | [`lamentations_3_22`](../verse_data/lamentations_3_22.json) | 17 | 2 | God's faithful love and mercy never fail. | love_kindness, who_god_is, courage_comfort |
| Luke 1:32 | [`luke_1_32`](../verse_data/luke_1_32.json) | 26 | 3 | Jesus is God's Son and the promised King. | jesus, gods_kingdom, gods_word_promises |
| Luke 2:11 | [`luke_2_11`](../verse_data/luke_2_11.json) | 18 | 2 | Jesus the Savior was born in Bethlehem. | jesus, forgiveness_salvation |
| Luke 6:27 | [`luke_6_27`](../verse_data/luke_6_27.json) | 20 | 2 | Love your enemies and be kind to those who hate you. | love_kindness, wise_choices |
| Luke 19:10 | [`luke_19_10`](../verse_data/luke_19_10.json) | 13 | 1 | Jesus came to find and save the lost. | jesus, forgiveness_salvation |
| Mark 1:17 | [`mark_1_17`](../verse_data/mark_1_17.json) | 13 | 1 | Follow Jesus and help others become His disciples. | jesus, wise_choices |
| Mark 10:45 | [`mark_10_45`](../verse_data/mark_10_45.json) | 25 | 2 | Jesus came to serve and give His life to save others. | jesus, forgiveness_salvation, love_kindness |
| Matthew 1:21 | [`matthew_1_21`](../verse_data/matthew_1_21.json) | 25 | 2 | Jesus came to save His people from their sins. | jesus, forgiveness_salvation |
| Matthew 5:16 | [`matthew_5_16`](../verse_data/matthew_5_16.json) | 23 | 2 | Let your good deeds bring glory to God. | wise_choices, love_kindness |
| Matthew 6:20 | [`matthew_6_20`](../verse_data/matthew_6_20.json) | 24 | 2 | Treasure things in heaven that will last forever. | gods_kingdom, wise_choices |
| Matthew 6:26 | [`matthew_6_26`](../verse_data/matthew_6_26.json) | 32 | 3 | God cares for the birds, and we matter even more. | faith_trust, courage_comfort, gods_creation |
| Matthew 6:33 | [`matthew_6_33`](../verse_data/matthew_6_33.json) | 19 | 2 | Put God's kingdom and what is right first. | gods_kingdom, wise_choices, faith_trust |
| Matthew 7:12 | [`matthew_7_12`](../verse_data/matthew_7_12.json) | 25 | 2 | Treat others the way you want to be treated. | love_kindness, wise_choices |
| Matthew 11:28 | [`matthew_11_28`](../verse_data/matthew_11_28.json) | 16 | 2 | Jesus invites the weary to come to Him for rest. | jesus, courage_comfort |
| Matthew 12:40 | [`matthew_12_40`](../verse_data/matthew_12_40.json) | 34 | 3 | Jonah's time in the fish points to Jesus' burial. | jesus, forgiveness_salvation |
| Matthew 18:3 | [`matthew_18_3`](../verse_data/matthew_18_3.json) | 22 | 2 | Enter God's kingdom with the humility and trust of a child. | gods_kingdom, faith_trust |
| Matthew 22:31-32 | [`matthew_22_31_32`](../verse_data/matthew_22_31_32.json) | 24 | 2 | God is the same God Abraham, Isaac, and Jacob worshiped. | who_god_is |
| Matthew 22:37-38 | [`matthew_22_37_38`](../verse_data/matthew_22_37_38.json) | 28 | 3 | God's greatest command is to love Him with everything we are. | wise_choices, love_kindness |
| Matthew 24:44 | [`matthew_24_44`](../verse_data/matthew_24_44.json) | 22 | 2 | Be ready because Jesus will return when we least expect Him. | jesus, gods_kingdom |
| Matthew 28:19 | [`matthew_28_19`](../verse_data/matthew_28_19.json) | 25 | 2 | Jesus sends us to make disciples in every nation. | jesus, gods_kingdom |
| Matthew 28:20 | [`matthew_28_20`](../verse_data/matthew_28_20.json) | 14 | 1 | Jesus promises to be with His followers always. | jesus, courage_comfort, gods_word_promises |
| Numbers 23:19 | [`numbers_23_19`](../verse_data/numbers_23_19.json) | 32 | 3 | God never lies and always keeps His promises. | gods_word_promises, who_god_is, faith_trust |
| Philippians 2:8 | [`philippians_2_8`](../verse_data/philippians_2_8.json) | 21 | 2 | Jesus humbly obeyed, even when it meant dying on the cross. | jesus, forgiveness_salvation |
| Philippians 2:10 | [`philippians_2_10`](../verse_data/philippians_2_10.json) | 19 | 2 | Every knee will bow before Jesus. | jesus, gods_kingdom, prayer_praise |
| Philippians 4:6 | [`philippians_4_6`](../verse_data/philippians_4_6.json) | 18 | 2 | Bring your worries to God in prayer with thanks. | prayer_praise, courage_comfort, faith_trust |
| Philippians 4:13 | [`philippians_4_13`](../verse_data/philippians_4_13.json) | 11 | 1 | Christ gives us strength. | courage_comfort, faith_trust, jesus |
| Proverbs 3:5 | [`proverbs_3_5`](../verse_data/proverbs_3_5.json) | 15 | 1 | Trust God more than your own understanding. | faith_trust, wise_choices |
| Proverbs 14:12 | [`proverbs_14_12`](../verse_data/proverbs_14_12.json) | 18 | 2 | A choice that seems right can lead to death. | wise_choices |
| Proverbs 15:3 | [`proverbs_15_3`](../verse_data/proverbs_15_3.json) | 15 | 1 | God sees everything we do, good or bad. | who_god_is, wise_choices |
| Proverbs 16:16 | [`proverbs_16_16`](../verse_data/proverbs_16_16.json) | 16 | 2 | Wisdom and understanding are worth more than riches. | wise_choices |
| Proverbs 17:17 | [`proverbs_17_17`](../verse_data/proverbs_17_17.json) | 13 | 1 | True friends love each other at all times. | love_kindness |
| Psalm 23:4 | [`psalm_23_4`](../verse_data/psalm_23_4.json) | 30 | 3 | God is with us even in the darkest times. | courage_comfort, faith_trust |
| Psalm 24:8 | [`psalm_24_8`](../verse_data/psalm_24_8.json) | 16 | 2 | The Lord is the strong and mighty King of Glory. | who_god_is, gods_kingdom |
| Psalm 27:1 | [`psalm_27_1`](../verse_data/psalm_27_1.json) | 24 | 2 | God guides and protects us, so we can be brave. | courage_comfort, faith_trust |
| Psalm 29:4 | [`psalm_29_4`](../verse_data/psalm_29_4.json) | 14 | 1 | God's voice is powerful and majestic. | who_god_is |
| Psalm 34:15 | [`psalm_34_15`](../verse_data/psalm_34_15.json) | 17 | 2 | God watches over His people and hears their cries. | courage_comfort, prayer_praise |
| Psalm 46:1 | [`psalm_46_1`](../verse_data/psalm_46_1.json) | 13 | 1 | God is our strength and help in trouble. | courage_comfort, faith_trust |
| Psalm 47:2 | [`psalm_47_2`](../verse_data/psalm_47_2.json) | 14 | 1 | God is the awesome King over all the earth. | who_god_is, gods_kingdom, prayer_praise |
| Psalm 77:11 | [`psalm_77_11`](../verse_data/psalm_77_11.json) | 16 | 2 | Remember the wonderful things God has done. | faith_trust, prayer_praise |
| Psalm 91:1 | [`psalm_91_1`](../verse_data/psalm_91_1.json) | 18 | 2 | God is a shelter for those who trust Him. | courage_comfort, faith_trust |
| Psalm 96:5 | [`psalm_96_5`](../verse_data/psalm_96_5.json) | 18 | 2 | The Lord alone is God, and He made the heavens. | who_god_is, gods_creation |
| Psalm 98:4 | [`psalm_98_4`](../verse_data/psalm_98_4.json) | 20 | 2 | Sing joyfully and praise God. | prayer_praise |
| Psalm 100:3 | [`psalm_100_3`](../verse_data/psalm_100_3.json) | 26 | 3 | God made us, and we belong to Him. | gods_creation, who_god_is |
| Psalm 103:19 | [`psalm_103_19`](../verse_data/psalm_103_19.json) | 14 | 1 | God's kingdom rules over everything. | gods_kingdom, who_god_is |
| Psalm 105:8 | [`psalm_105_8`](../verse_data/psalm_105_8.json) | 13 | 1 | God remembers His covenant promises forever. | gods_word_promises, faith_trust |
| Psalm 115:2-3 | [`psalm_115_2_3`](../verse_data/psalm_115_2_3.json) | 19 | 2 | God rules from heaven and does as He pleases. | who_god_is, gods_kingdom |
| Psalm 117:2 | [`psalm_117_2`](../verse_data/psalm_117_2.json) | 17 | 2 | Praise God for His faithful love that lasts forever. | prayer_praise, love_kindness, gods_word_promises |
| Psalm 118:6 | [`psalm_118_6`](../verse_data/psalm_118_6.json) | 17 | 2 | God is on our side, so we can be brave. | courage_comfort, faith_trust |
| Psalm 119:36 | [`psalm_119_36`](../verse_data/psalm_119_36.json) | 11 | 1 | Ask God to help you love His Word more than riches. | gods_word_promises, prayer_praise, wise_choices |
| Psalm 119:105 | [`psalm_119_105`](../verse_data/psalm_119_105.json) | 14 | 1 | God's Word shows us the way. | gods_word_promises, wise_choices |
| Psalm 121:1-2 | [`psalm_121_1_2`](../verse_data/psalm_121_1_2.json) | 26 | 3 | Our help comes from God, who made everything. | courage_comfort, gods_creation, faith_trust |
| Psalm 128:1 | [`psalm_128_1`](../verse_data/psalm_128_1.json) | 12 | 1 | God blesses those who honor Him and follow His ways. | wise_choices, faith_trust |
| Psalm 135:6 | [`psalm_135_6`](../verse_data/psalm_135_6.json) | 22 | 2 | God rules everywhere, from heaven to the deepest seas. | who_god_is, gods_kingdom |
| Psalm 136:1 | [`psalm_136_1`](../verse_data/psalm_136_1.json) | 14 | 1 | Thank God for His goodness and everlasting love. | prayer_praise, love_kindness, who_god_is |
| Revelation 7:9 | [`revelation_7_9`](../verse_data/revelation_7_9.json) | 29 | 3 | People from every nation will worship before God's throne. | gods_kingdom, prayer_praise, jesus |
| Romans 3:10-11 | [`romans_3_10_11`](../verse_data/romans_3_10_11.json) | 23 | 2 | No one is righteous on their own. | forgiveness_salvation |
| Romans 3:23 | [`romans_3_23`](../verse_data/romans_3_23.json) | 12 | 1 | We have all sinned and fall short of God's goodness. | forgiveness_salvation |
| Romans 5:8 | [`romans_5_8`](../verse_data/romans_5_8.json) | 18 | 2 | God showed His love when Christ died for sinners. | forgiveness_salvation, love_kindness, jesus |
| Romans 6:23 | [`romans_6_23`](../verse_data/romans_6_23.json) | 20 | 2 | Sin brings death, but God gives eternal life through Jesus. | forgiveness_salvation, jesus |
| Romans 8:18 | [`romans_8_18`](../verse_data/romans_8_18.json) | 18 | 2 | Future glory with God is greater than today's suffering. | courage_comfort, gods_kingdom |
| Romans 8:28 | [`romans_8_28`](../verse_data/romans_8_28.json) | 24 | 2 | God works for good in the lives of His people. | faith_trust, courage_comfort |
| Romans 8:31 | [`romans_8_31`](../verse_data/romans_8_31.json) | 20 | 2 | If God is for us, we can face opposition bravely. | courage_comfort, faith_trust |
| Romans 10:15 | [`romans_10_15`](../verse_data/romans_10_15.json) | 24 | 2 | Sharing the good news about Jesus is a beautiful thing. | jesus, forgiveness_salvation |
| Romans 12:2 | [`romans_12_2`](../verse_data/romans_12_2.json) | 35 | 3 | Let God change how you think and live. | wise_choices |

## 3. Topic coverage and taxonomy review

| Display label | Topic ID | Published verses |
| --- | --- | ---: |
| Who God Is | `who_god_is` | 23 |
| God's Creation | `gods_creation` | 6 |
| Jesus | `jesus` | 42 |
| Forgiveness & Salvation | `forgiveness_salvation` | 32 |
| Faith & Trust | `faith_trust` | 34 |
| Courage & Comfort | `courage_comfort` | 27 |
| Love & Kindness | `love_kindness` | 17 |
| Making Wise Choices | `wise_choices` | 22 |
| Prayer & Praise | `prayer_praise` | 16 |
| God's Word & Promises | `gods_word_promises` | 15 |
| The Holy Spirit | `holy_spirit` | 8 |
| God's Kingdom | `gods_kingdom` | 17 |
| Total memberships (not unique verses) | | 259 |

**Cross-tag coverage:** 17 verses have one topic, 76 have two, 30 have three; 106 appear in multiple topic lists. 123 unique published IDs covered, zero orphans, zero duplicate tags within a verse. 23 tier 1, 75 tier 2, 25 tier 3. Largest overlap pairs (counts of distinct verses sharing both tags, not disjoint):
- Jesus + Forgiveness & Salvation: 26
- Faith & Trust + Courage & Comfort: 16
- Love & Kindness + Making Wise Choices: 7
- Who God Is + God's Kingdom: 6
- Jesus + God's Word & Promises: 6
- Who God Is + Faith & Trust: 5
- Jesus + Courage & Comfort: 5
- Jesus + Love & Kindness: 5
- Jesus + God's Kingdom: 5
- Who God Is + Prayer & Praise: 4

**Recommendation:** retain the twelve planned topic IDs for VP02 if owner approves. The Jesus and Forgiveness & Salvation collections naturally overlap because of the catalog's Gospel focus. Avoid inventing extra tags just to balance totals. God's Creation is small (6) and the Holy Spirit (8) is also relatively small, but both are clear, useful standalone subjects for children. Consider changing the *display label* “Jesus” to “Jesus & Following Him” only if owner wants the evangelism/following verses (Mark 1:17, Matthew 28:19, Romans 10:15, Acts 1:8) more discoverable; no new topic ID or label change proposed as a requirement. God's Kingdom remains focused on God's rule and future kingdom, not a catchall. Love & Kindness deliberately includes both God's love and love for others, including loving God; keep this overlap intentional. A separate “Sharing Jesus” category could be a later enhancement, not necessary to cover any orphan. Do not pad smaller categories with incidental mentions (e.g. “heavens” in Psalm 135:6 is sovereignty, not creation). Review distribution as a whole, not a fixed number per child (unlearned counts vary).

## 4. Starter pack verification

All six fixed starter entries are distinct, in the catalog, and directly verified `published: true`, `translation: "BSB"` and matching internal IDs. Maintain exact owner order.

| Tile | Reference | ID | Words | Tier |
| ---: | --- | --- | ---: | ---: |
| 1 | Genesis 1:1 | `genesis_1_1` | 10 | 1 |
| 2 | Philippians 4:13 | `philippians_4_13` | 11 | 1 |
| 3 | John 3:16 | `john_3_16` | 27 | 3 |
| 4 | Proverbs 3:5 | `proverbs_3_5` | 15 | 1 |
| 5 | Psalm 46:1 | `psalm_46_1` | 13 | 1 |
| 6 | 1 Peter 5:7 | `1_peter_5_7` | 11 | 1 |

**Excluded:** John 11:35 (`john_11_35`), 2 words, BSB, explicitly `published: false`, meaning and reflection present. Not in master table, counts, starter pack or topic coverage; no change to publication or missing Meaning narration asset.

## 5. Wording and theological review notes (no existing content edits)

The summaries follow the app's existing Christian teaching and are editorial proposals, not independent theological rulings. Keep the actual memorized excerpt, existing Meaning, and reflections untouched. Specifically:
- **Philippians 4:13 / Psalm 46:1 / Joshua 1:9 / Isaiah 41:10 / Psalm 91:1 / Psalm 118:6 / Romans 8:31:** strength, presence and comfort are not guarantees of winning, never suffering, or never being harmed. Reflections often explicitly reject those misunderstandings. Short summaries preserve that distinction and do not imply that feeling afraid is a moral failure.
- **John 3:16 / Acts 16:31 / John 1:12 / John 11:25:** keep belief in Jesus explicit rather than suggesting automatic salvation for everyone or by another family member's faith. The Acts reflection explicitly rejects automatic household salvation. For John 3:16 the draft retains the belief condition rather than omitting it to shorten the sentence; owner may prefer “God loves the world and sent Jesus to save believers.”
- **Ephesians 2:8–9 / Matthew 11:28 / Romans 6:23 / John 14:6:** avoid presenting salvation as a reward earned by memorization or good behavior; distinguish Jesus' invitation to rest from a promise of physical rest/no difficulties. Romans 6:23 keeps both sin's consequence and God's gift.
- **1 Corinthians 15:22:** “in Christ” matters; source meaning and reflection describe those who belong to Christ. Do not summarize as everyone automatically receives eternal life. **John 6:35** uses bread/water spiritually, not a promise of unlimited food.
- **1 Corinthians 3:16:** stored text says “you yourselves” and “God's temple”; communal wording “God's Spirit lives in His people together” avoids reducing it solely to individual anatomy. Existing Meaning also discusses individual believers; no change proposed.
- **Matthew 18:3:** stored Meaning emphasizes childlike trust; humility is a proposed nuance of becoming like children. Owner can approve or choose “Trust God like a child to enter His kingdom.” Avoid implying every child has a safe parent or that becoming younger earns entry. **Luke 6:27:** existing reflection explicitly says kindness does not mean allowing continued harm; keep that boundary in deeper teaching. **Acts 5:29:** not blanket permission to disobey parents or teachers; summary limits it to being told to disobey God.
- **Genesis 50:20 / Romans 8:28:** God can work good through hardship; evil is not itself good and we cannot promise a particular outcome. **Matthew 6:26 / 6:33:** God's care is not a promise of wealth or exemption from hardship.
- **God's covenant promises / Joshua 21:45 / Acts 2:38–39:** preserve actual audience/excerpt rather than promising every historical covenant detail to every child. Acts 2:38–39 stored excerpt starts with the Spirit gift (omits preceding repentance/baptism language and later qualifier); summary focuses on that gift, not a doctrinal claim about baptism. **2 Timothy 1:7** follows existing Meaning's Spirit interpretation, but summary does not equate the “spirit” wording with a new doctrinal statement.
- **Matthew 12:40 / John 3:14–15 / Matthew 22:31–32:** avoid adding missing passage material as if in the selected text. The first excerpt compares Jonah to Jesus' burial; the existing reflection supplies resurrection context. Matthew 22:31–32 only includes the question and patriarchs quotation, not the following “God of the living” sentence; summary reflects the stored excerpt and Meaning.
- Other excerpts visibly begin/end mid-quotation or are shortened: e.g. Acts 1:8, 1 Samuel 16:7 trailing closing quotation marks; Mark 1:17 opening speech has no closing quote; Matthew 28:20 contains only the promise clause; Hebrews 10:19 is an introductory clause with terminal period; Isaiah 46:9–10 is abbreviated. These are observations from the stored JSON, not an external BSB textual audit or a request to alter recordings. Use exact stored text in Read Full Verse (the full **stored** verse), not a replacement from another edition.
- **Existing copy issues noticed** (separate owner decision, not VP02 scope): Romans 8:18 meaning distractor “secrety mystery”; Romans 8:31 application “God' good plan”; Exodus 15:11 Meaning lacks terminal punctuation; Philippians 2:10 application “really was the Son of God” could imply past-only identity (consider “really is” separately); Psalm 121:1–2 Meaning “strong enough to fix any problem” should not imply guaranteed resolution, as the reflection correctly distinguishes. These are review flags, not runtime defects or edits. No exhaustive proofread/translation/acoustic verification claimed.

**Summary length:** 121/123 within the preferred 5–12 word band using the same token rule. Shorter exceptions intentionally avoid filler:
- Philippians 4:13: 4 words — Christ gives us strength.
- Genesis 1:1: 3 words — God created everything.
No summary should be silently truncated to fit; device fitting belongs to VP03. Longer theological explanations remain in existing Meaning.

## 6. Validation and next gate

- Read-only GitHub inspection: catalog/directory and all 124 JSONs successfully inspected at pinned SHA, full Meaning/reflection included; 124 unique IDs, 123 true/one false, no unavailable source. Candidate table has exactly 123 unique rows matching eligible IDs, no unknown/duplicate tags, all six starters, topic and tier aggregates derived from rows. No separate automated re-fetch assertion of transcribed reference/count values claimed; VP02 must compare against real verse JSON before applying metadata.
- This is an editorial audit, not runtime implementation or an independent Bible translation review. No local Node test suite, build, device, Xcode, or audio test; not needed for docs-only packet. Exact PR-head Actions must be checked before merge; prior CI is baseline evidence only.
- Owner review of **all summaries, topic memberships, labels and noted wording decisions** is the next gate. Revise this audit as needed; do not update original verse JSON, runtime, existing Meanings/reflections, or publication in this PR. After owner approval/merge and separate request, VP02 applies approved metadata and validates exact source counts/reference/eligibility and preservation. Existing audio/reward/privacy/release gates unchanged.

[Roadmap](VERSE-PICKER-PR-ROADMAP.md) · [Living handoff](PROJECT-HANDOFF.md).
