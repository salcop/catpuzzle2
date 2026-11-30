/* localisation: ko / en / ja + story script */
(function () {
  'use strict';
  var S = {
    ko: {
      title: '냥냥 익스프레스', subtitle: '고양이 열차 퍼즐', tapStart: '화면을 터치해서 출발!', loading: '역을 준비하는 중…',
      level: '레벨', play: '레벨 {n} 출발!', hard: '어려움', super: '매우 어려움', hardLevel: '어려운 레벨!', superLevel: '매우 어려운 레벨!',
      hardSub: '보상 ×2', superSub: '보상 ×3',
      settings: '설정', music: '배경음악', sound: '효과음', vibration: '진동', language: '언어', on: '켜짐', off: '꺼짐',
      privacy: '개인정보처리방침', privacyOptions: '광고 개인정보 설정', restore: '구매 복원', credits: '만든 사람',
      removeAds: '광고 제거', removeAdsDesc: '레벨 사이 전면 광고가 영원히 사라져요.\n보너스 생선 1,000마리 + 부스터 3종 세트!\n(원할 때만 보는 보상 광고는 그대로 이용 가능)',
      buy: '구매하기', purchased: '구매 완료! 고마워요!',
      watchAd: '광고 보기', free: '무료', retry: '다시 하기', home: '홈', next: '다음 레벨', close: '닫기', ok: '좋아요',
      clear: '클리어!', failed: '앗, 대기석이 꽉 찼어요!', failedNoMove: '움직일 고양이가 없어요!',
      reviveTitle: '이어하기', reviveDesc: '특급 열차가 대기 중인 고양이 3마리를\n먼저 태워 갈게요!', reviveAd: '광고 보고 이어하기', reviveFish: '{n} 생선으로 이어하기',
      reward: '보상', double: '광고 보고 2배 받기', combo: '최대 콤보', perfect: '완벽 운행',
      boosterSeat: '방석 +1', boosterSeatD: '이번 판 대기석을 한 칸 늘려요.', boosterLift: '풍선', boosterLiftD: '막힌 고양이·얼음 고양이도 원하는 고양이를 바로 꺼내요.', boosterUndo: '되돌리기', boosterUndoD: '마지막으로 움직인 고양이를 되돌려요.',
      boosterNew: '새 부스터!', buyFor: '{n} 생선', notEnough: '생선이 부족해요', getFish: '생선 받기', fishAd: '광고 보고 생선 {n}마리', fishAdLeft: '오늘 남은 횟수 {n}',
      selectCat: '꺼낼 고양이를 터치하세요', seatUsed: '이미 사용했어요', nothingUndo: '되돌릴 수 없어요',
      daily: '매일 선물', day: '{n}일차', claim: '받기', comeBack: '내일 또 만나요!',
      built: '완성!', stationDone: '역 꾸미기 완료!', stations: '노선도',
      chapterProg: '레벨 {a}/{b}', decorProg: '꾸미기 {a}/{b}',
      tut1: '같은 색 열차에 고양이를 태워요!\n반짝이는 고양이를 터치!', tut2: '색이 다른 고양이는 대기 방석에서 기다려요.\n방석이 모두 차면 실패!', tut3: '앞이 막힌 고양이는 나갈 수 없어요.\n길을 열어 주세요!',
      tutMystery: '상자 속 고양이는 길이 열리면\n정체가 보여요!', tutSleep: '졸린 고양이는 다른 고양이가\n숫자만큼 타면 깨어나요.', tutNext: '다음 열차 색을 보고 미리 계획하세요!',
      tutIce: '얼음 고양이는 바로 옆 고양이가 나가면\n얼음이 녹아서 움직일 수 있어요!',
      comboWords: ['좋아요!', '냥콤보!', '대단해요!', '냥냥 최고!', '전설의 역장!'],
      exitTitle: '게임을 종료할까요?', yes: '네', no: '아니요', paused: '일시정지',
      adNotReady: '광고를 불러오는 중이에요. 잠시 후 다시 시도해 주세요.', adFailed: '광고를 볼 수 없어요. 보상은 다음 기회에!',
      stationNames: ['벚꽃 언덕역', '바닷가 소금역', '단풍 숲역', '눈꽃 온천역', '별빛 종착역'],
      credits_text: '기획 · 프로그래밍 · 아트 · 사운드 · 시나리오\n1인 개발\n\n모든 그래픽과 사운드는 코드로 직접 만들었어요.',
      resume: '이어서 플레이', version: '버전', tapCat: '쓰담쓰담~',
      stars: '별', streak: '{n}연승!', streakBonus: '연승 보너스', fever: '피버 타임!', feverSub: '보상 ×2',
      helper: '도움 방석 준비 완료! (대기석 +1)', chest: '별 상자', chestDesc: '이 역에서 별을 모아 상자를 열어요!', open: '열기', opened: '열림',
      missions: '오늘의 미션', mWin: '레벨 {n}번 클리어', mCombo: '콤보 {n} 달성', mStar: '별 3개로 클리어 {n}번', mBooster: '부스터 {n}번 사용', mAll: '모든 미션 완료 보너스',
      newRecord: '최고 기록!', allStars: '모든 별 획득!', starHint: '대기석을 적게 쓸수록 별이 많아요',
      tower: '캣타워', towerDesc: '생선으로 한 층씩 쌓아요. 층마다 새 친구가 이사 와요!', buildFloor: '{n}층 올리기', towerGift: '3층마다 선물!', towerDone: '캣타워 완성!', floor: '{n}층', residents: '사는 고양이 {n}마리',
      bench4: '대기석 4칸!'
    },
    en: {
      title: 'Meow Meow Express', subtitle: 'Cat Train Puzzle', tapStart: 'Tap to depart!', loading: 'Preparing the station…',
      level: 'Level', play: 'Play Level {n}', hard: 'Hard', super: 'Super Hard', hardLevel: 'Hard Level!', superLevel: 'Super Hard Level!',
      hardSub: 'Rewards ×2', superSub: 'Rewards ×3',
      settings: 'Settings', music: 'Music', sound: 'Sound', vibration: 'Vibration', language: 'Language', on: 'On', off: 'Off',
      privacy: 'Privacy Policy', privacyOptions: 'Ad Privacy Options', restore: 'Restore Purchase', credits: 'Credits',
      removeAds: 'Remove Ads', removeAdsDesc: 'No more ads between levels, forever.\nBonus 1,000 fish + 3 boosters!\n(Optional reward videos stay available)',
      buy: 'Buy', purchased: 'Purchased! Thank you!',
      watchAd: 'Watch Ad', free: 'Free', retry: 'Retry', home: 'Home', next: 'Next Level', close: 'Close', ok: 'OK',
      clear: 'Clear!', failed: 'Oh no, the bench is full!', failedNoMove: 'No cat can move!',
      reviveTitle: 'Continue?', reviveDesc: 'An express train will pick up\n3 waiting cats first!', reviveAd: 'Watch Ad & Continue', reviveFish: 'Continue for {n} fish',
      reward: 'Reward', double: 'Watch Ad for ×2', combo: 'Best Combo', perfect: 'Perfect Run',
      boosterSeat: 'Cushion +1', boosterSeatD: 'Adds one bench seat for this level.', boosterLift: 'Balloon', boosterLiftD: 'Lift out any cat, even a blocked or frozen one.', boosterUndo: 'Undo', boosterUndoD: 'Take back your last move.',
      boosterNew: 'New Booster!', buyFor: '{n} fish', notEnough: 'Not enough fish', getFish: 'Get Fish', fishAd: 'Watch ad: +{n} fish', fishAdLeft: '{n} left today',
      selectCat: 'Tap a cat to lift', seatUsed: 'Already used', nothingUndo: 'Nothing to undo',
      daily: 'Daily Gift', day: 'Day {n}', claim: 'Claim', comeBack: 'See you tomorrow!',
      built: 'Done!', stationDone: 'Station complete!', stations: 'Route Map',
      chapterProg: 'Level {a}/{b}', decorProg: 'Decor {a}/{b}',
      tut1: 'Board cats onto the train of the same colour!\nTap the shining cat!', tut2: 'Other colours wait on the bench.\nIf every seat fills up, you fail!', tut3: 'Blocked cats can’t get out.\nClear a path first!',
      tutMystery: 'Cats in boxes reveal themselves\nonce their path opens!', tutSleep: 'Sleepy cats wake up after\nthat many cats board.', tutNext: 'Check the next trains and plan ahead!',
      tutIce: 'Frozen cats thaw when a cat\nright next to them leaves!',
      comboWords: ['Nice!', 'Meow Combo!', 'Amazing!', 'Purrfect!', 'Legendary!'],
      exitTitle: 'Quit the game?', yes: 'Yes', no: 'No', paused: 'Paused',
      adNotReady: 'Ad is loading. Please try again shortly.', adFailed: 'Ad unavailable. Maybe next time!',
      stationNames: ['Blossom Hill', 'Seaside Salt', 'Maple Forest', 'Snowy Onsen', 'Starlight Terminal'],
      credits_text: 'Design · Code · Art · Sound · Story\nSolo developer\n\nEvery graphic and sound is generated from code.',
      resume: 'Resume', version: 'Version', tapCat: 'Pat pat~',
      stars: 'Stars', streak: '{n} win streak!', streakBonus: 'Streak bonus', fever: 'FEVER TIME!', feverSub: 'Rewards ×2',
      helper: 'Helper cushion ready! (+1 bench seat)', chest: 'Star Chest', chestDesc: 'Collect stars at this station to open chests!', open: 'Open', opened: 'Opened',
      missions: 'Daily Missions', mWin: 'Clear {n} levels', mCombo: 'Reach a {n} combo', mStar: 'Get 3 stars {n} times', mBooster: 'Use {n} boosters', mAll: 'All missions bonus',
      newRecord: 'New record!', allStars: 'All stars!', starHint: 'Use the bench less for more stars',
      tower: 'Cat Tower', towerDesc: 'Build it floor by floor with fish. A new friend moves in on every floor!', buildFloor: 'Build floor {n}', towerGift: 'Gift every 3 floors!', towerDone: 'Cat Tower complete!', floor: 'Floor {n}', residents: '{n} residents',
      bench4: 'Only 4 seats!'
    },
    ja: {
      title: 'にゃんにゃんエクスプレス', subtitle: 'ねこ電車パズル', tapStart: 'タップで出発進行！', loading: '駅を準備中…',
      level: 'レベル', play: 'レベル {n} 出発！', hard: 'むずかしい', super: '超むずかしい', hardLevel: 'むずかしいレベル！', superLevel: '超むずかしいレベル！',
      hardSub: '報酬 ×2', superSub: '報酬 ×3',
      settings: '設定', music: 'BGM', sound: '効果音', vibration: 'バイブ', language: '言語', on: 'オン', off: 'オフ',
      privacy: 'プライバシーポリシー', privacyOptions: '広告のプライバシー設定', restore: '購入を復元', credits: 'クレジット',
      removeAds: '広告を削除', removeAdsDesc: 'レベル間の広告がずっと消えます。\nボーナス：魚1,000匹＋ブースター3種！\n（好きな時に見るリワード広告は利用できます）',
      buy: '購入', purchased: '購入完了！ありがとう！',
      watchAd: '広告を見る', free: '無料', retry: 'リトライ', home: 'ホーム', next: '次のレベル', close: '閉じる', ok: 'OK',
      clear: 'クリア！', failed: 'あっ、ベンチが満員！', failedNoMove: '動けるねこがいません！',
      reviveTitle: 'コンティニュー', reviveDesc: '特急電車が待っているねこを\n3匹先に乗せていくよ！', reviveAd: '広告を見て続ける', reviveFish: '魚{n}匹で続ける',
      reward: '報酬', double: '広告を見て2倍', combo: '最大コンボ', perfect: 'パーフェクト運行',
      boosterSeat: 'ざぶとん+1', boosterSeatD: 'このレベルだけベンチを1席ふやします。', boosterLift: 'ふうせん', boosterLiftD: 'ふさがれた・凍ったねこも取り出せます。', boosterUndo: 'もどす', boosterUndoD: '最後の一手をもどします。',
      boosterNew: '新しいブースター！', buyFor: '魚{n}匹', notEnough: '魚が足りません', getFish: '魚をもらう', fishAd: '広告で魚+{n}', fishAdLeft: '今日あと{n}回',
      selectCat: '取り出すねこをタップ', seatUsed: '使用済みです', nothingUndo: 'もどせません',
      daily: 'デイリーギフト', day: '{n}日目', claim: '受け取る', comeBack: 'また明日ね！',
      built: '完成！', stationDone: '駅の飾りつけ完了！', stations: '路線図',
      chapterProg: 'レベル {a}/{b}', decorProg: '飾り {a}/{b}',
      tut1: '同じ色の電車にねこを乗せよう！\n光っているねこをタップ！', tut2: '色が違うねこはベンチで待つよ。\n席が全部うまったら失敗！', tut3: 'ふさがれたねこは出られないよ。\n先に道を開けよう！',
      tutMystery: '箱の中のねこは道が開くと\n正体がわかるよ！', tutSleep: 'ねむいねこは、数字の数だけ\nねこが乗ると起きるよ。', tutNext: '次の電車の色を見て計画しよう！',
      tutIce: '凍ったねこは、となりのねこが\n出ていくと氷がとけるよ！',
      comboWords: ['いいね！', 'にゃんコンボ！', 'すごい！', 'にゃんにゃん最高！', '伝説の駅長！'],
      exitTitle: 'ゲームを終了しますか？', yes: 'はい', no: 'いいえ', paused: '一時停止',
      adNotReady: '広告を読み込み中です。少し後でお試しください。', adFailed: '広告を表示できません。また今度！',
      stationNames: ['さくら丘駅', '海辺しお駅', 'もみじの森駅', '雪見温泉駅', '星あかり終着駅'],
      credits_text: '企画・プログラム・アート・サウンド・シナリオ\nひとり開発\n\nすべてのグラフィックとサウンドはコードで作りました。',
      resume: '続きから', version: 'バージョン', tapCat: 'なでなで〜',
      stars: 'スター', streak: '{n}連勝！', streakBonus: '連勝ボーナス', fever: 'フィーバー！', feverSub: '報酬 ×2',
      helper: 'おたすけざぶとん！（ベンチ+1）', chest: 'スター宝箱', chestDesc: 'この駅でスターを集めて宝箱を開けよう！', open: '開ける', opened: '開封済',
      missions: '今日のミッション', mWin: 'レベルを{n}回クリア', mCombo: '{n}コンボ達成', mStar: 'スター3つで{n}回クリア', mBooster: 'ブースターを{n}回使う', mAll: '全ミッション達成ボーナス',
      newRecord: '新記録！', allStars: 'スターコンプリート！', starHint: 'ベンチを使わないほどスターが増えるよ',
      tower: 'キャットタワー', towerDesc: '魚で1階ずつ積み上げよう。階ごとに新しい友だちが引っ越してくるよ！', buildFloor: '{n}階をつくる', towerGift: '3階ごとにプレゼント！', towerDone: 'キャットタワー完成！', floor: '{n}階', residents: '住人 {n}匹',
      bench4: 'ベンチ4席！'
    }
  };

  var STORY = {
    ko: {
      names: { mochi: '모찌', gomi: '고미 할아버지', mari: '마리', bam: '밤톨', yuzu: '유자', luna: '루나' },
      c0in: [['gomi', '어서 오렴, 모찌야. 여기가 할아버지가 50년 동안 지켜 온 냥냥 철도란다.'], ['mochi', '우와… 그런데 역이 많이 낡았어요.'], ['gomi', '손님이 줄어서 말이야. 하지만 마을 고양이들은 아직도 친구를 만나러 가고 싶어 한단다.'], ['gomi', '오늘부터 네가 역장이야! 같은 색 열차에 손님들을 태워 주렴. 받은 생선으로 역도 예쁘게 꾸미고.'], ['mochi', '맡겨 주세요! 냥냥 익스프레스, 출발 진행~!']],
      c0out: [['gomi', '벚꽃 언덕역이 다시 반짝이는구나! 정말 잘했다.'], ['mochi', '다음 역은 어디예요?'], ['gomi', '바닷가 소금역이란다. 짭짤한 바닷바람이 기다리고 있지.']],
      c1in: [['mari', '안녕! 항구 고양이 마리야. 생선 시장에 가려는 손님이 잔뜩인데 기차가 안 와서 큰일이었어!'], ['mochi', '이제 걱정 마세요. 제가 한 분도 빠짐없이 태워 드릴게요!']],
      c1out: [['mari', '고마워, 꼬마 역장님! 이 조개 배지는 선물이야.'], ['mari', '다음은 단풍 숲역이야. 도토리 축제 준비로 북적일걸?']],
      c2in: [['bam', '저, 저는 밤톨이에요… 도토리 축제가 곧인데 손님들이 숲에서 길을 잃었어요.'], ['mochi', '축제 열차는 제가 운행할게요. 걱정 마세요!']],
      c2out: [['bam', '축제가 열렸어요! 역장님 덕분이에요. 도토리 한 바구니 드릴게요!'], ['gomi', '허허, 다음은 할아버지가 좋아하는 눈꽃 온천역이로구나.']],
      c3in: [['yuzu', '추운 날엔 온천이 최고지~ 그런데 눈 때문에 손님들이 꽁꽁 발이 묶였어.'], ['mochi', '따끈한 온천까지 제가 모셔다 드릴게요!']],
      c3out: [['yuzu', '후아~ 몸이 사르르 녹는다~ 고마워, 역장님.'], ['yuzu', '마지막 역은 별빛 종착역이야. 오늘 밤 별똥별 축제가 열린대!']],
      c4in: [['luna', '별빛 종착역에 온 걸 환영해. 오늘 밤 온 마을이 이곳에 모일 거야.'], ['gomi', '모찌야, 마지막 운행이다. 이번엔 할아버지도 같이 탈게.'], ['mochi', '네! 모두를 별빛 축제에 데려가요!']],
      c4out: [['luna', '봐, 별똥별이야! 철도가 다시 하나로 이어졌어.'], ['gomi', '모찌야, 네 덕분에 냥냥 철도가 다시 살아났구나. 정말 자랑스럽다.'], ['mochi', '할아버지, 앞으로도 계속 달릴 거예요! 순환선 개통, 출발 진행~!']]
    },
    en: {
      names: { mochi: 'Mochi', gomi: 'Grandpa Gomi', mari: 'Mari', bam: 'Chestnut', yuzu: 'Yuzu', luna: 'Luna' },
      c0in: [['gomi', 'Welcome, Mochi. This is the Meow Meow Railway I have looked after for fifty years.'], ['mochi', 'Wow… but the station looks pretty worn out.'], ['gomi', 'Fewer passengers these days. But the village cats still want to visit their friends.'], ['gomi', 'From today, you are the station master! Board passengers onto trains of their colour, and use the fish you earn to decorate the station.'], ['mochi', 'Leave it to me! Meow Meow Express, all aboard!']],
      c0out: [['gomi', 'Blossom Hill is sparkling again! Well done.'], ['mochi', 'Where is the next station?'], ['gomi', 'Seaside Salt Station. A salty sea breeze is waiting.']],
      c1in: [['mari', 'Hi! I’m Mari, the harbour cat. Everyone wants to go to the fish market but no train has come!'], ['mochi', 'Don’t worry. I’ll get every single one of them aboard!']],
      c1out: [['mari', 'Thanks, little station master! Take this shell badge.'], ['mari', 'Next is Maple Forest. They’re busy preparing the acorn festival!']],
      c2in: [['bam', 'I-I’m Chestnut… The acorn festival is soon, but the guests got lost in the woods.'], ['mochi', 'I’ll run the festival train. Leave it to me!']],
      c2out: [['bam', 'The festival has begun, thanks to you! Have a basket of acorns!'], ['gomi', 'Ho ho, next is my favourite: Snowy Onsen.']],
      c3in: [['yuzu', 'Nothing beats a hot spring on a cold day~ but the snow has everyone stuck.'], ['mochi', 'I’ll take you all to the warm onsen!']],
      c3out: [['yuzu', 'Ahh~ I’m melting~ Thank you, station master.'], ['yuzu', 'The last stop is Starlight Terminal. There’s a shooting-star festival tonight!']],
      c4in: [['luna', 'Welcome to Starlight Terminal. The whole village will gather here tonight.'], ['gomi', 'Mochi, this is the final run. Grandpa will ride along this time.'], ['mochi', 'Yes! Let’s take everyone to the starlight festival!']],
      c4out: [['luna', 'Look, a shooting star! The railway is connected again.'], ['gomi', 'Mochi, thanks to you the Meow Meow Railway lives again. I’m so proud of you.'], ['mochi', 'Grandpa, I’ll keep it running forever! The loop line is open — all aboard!']]
    },
    ja: {
      names: { mochi: 'もち', gomi: 'ごみじいちゃん', mari: 'マリ', bam: 'くりた', yuzu: 'ゆず', luna: 'ルナ' },
      c0in: [['gomi', 'ようこそ、もち。ここがじいちゃんが50年守ってきた、にゃんにゃん鉄道じゃ。'], ['mochi', 'わあ…でも駅がずいぶん古くなってるね。'], ['gomi', 'お客さんが減ってのう。でも村のねこたちは、今でも友だちに会いに行きたいんじゃ。'], ['gomi', '今日からおまえが駅長じゃ！同じ色の電車にお客さんを乗せておくれ。もらった魚で駅も飾っておくれ。'], ['mochi', 'まかせて！にゃんにゃんエクスプレス、出発進行～！']],
      c0out: [['gomi', 'さくら丘駅がまた輝いておる！よくやったのう。'], ['mochi', '次の駅はどこ？'], ['gomi', '海辺しお駅じゃ。しょっぱい潮風が待っておるぞ。']],
      c1in: [['mari', 'やあ！港ねこのマリだよ。魚市場に行きたいお客さんがいっぱいなのに、電車が来なくて困ってたの！'], ['mochi', 'もう大丈夫。ひとり残らず乗せてあげる！']],
      c1out: [['mari', 'ありがとう、ちびっこ駅長さん！この貝がらバッジをあげる。'], ['mari', '次はもみじの森駅。どんぐり祭りの準備でにぎやかだよ！']],
      c2in: [['bam', 'ぼ、ぼくはくりたです…どんぐり祭りがもうすぐなのに、お客さんが森で迷子に…'], ['mochi', 'お祭り電車はぼくが走らせるよ。まかせて！']],
      c2out: [['bam', 'お祭りが始まりました！駅長さんのおかげです。どんぐりをどうぞ！'], ['gomi', 'ほっほ、次はじいちゃんの大好きな雪見温泉駅じゃな。']],
      c3in: [['yuzu', '寒い日は温泉が一番～でも雪でお客さんが足止めされちゃって。'], ['mochi', 'あったかい温泉までお連れします！']],
      c3out: [['yuzu', 'ふぁ～とろける～ありがとう、駅長さん。'], ['yuzu', '最後の駅は星あかり終着駅。今夜は流れ星まつりなんだって！']],
      c4in: [['luna', '星あかり終着駅へようこそ。今夜は村じゅうがここに集まるわ。'], ['gomi', 'もち、最後の運行じゃ。今回はじいちゃんも乗るぞ。'], ['mochi', 'うん！みんなを星まつりに連れていこう！']],
      c4out: [['luna', '見て、流れ星！鉄道がまたひとつにつながったわ。'], ['gomi', 'もち、おまえのおかげでにゃんにゃん鉄道がよみがえった。本当に誇らしいぞ。'], ['mochi', 'じいちゃん、これからもずっと走り続けるよ！環状線開通、出発進行～！']]
    }
  };

  var I18N = { lang: 'ko', strings: S, story: STORY };
  I18N.detect = function () {
    var l = (navigator.language || 'ko').toLowerCase();
    if (l.indexOf('ko') === 0) return 'ko';
    if (l.indexOf('ja') === 0) return 'ja';
    return 'en';
  };
  I18N.t = function (key, vars) {
    var s = (S[I18N.lang] && S[I18N.lang][key]);
    if (s === undefined) s = S.en[key];
    if (s === undefined) return key;
    if (vars && typeof s === 'string') for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  };
  I18N.storyLines = function (key) { return (STORY[I18N.lang] || STORY.en)[key] || []; };
  I18N.name = function (sp) { return (STORY[I18N.lang] || STORY.en).names[sp] || sp; };
  window.I18N = I18N;
  window.T = I18N.t;
})();
