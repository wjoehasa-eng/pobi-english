/* Pobi English — 커리큘럼 데이터
 * 모든 예문은 실제 원어민 가정에서 쓰는 구어체(Bluey / Peppa Pig 수준)로 작성.
 * 개인정보(실명·학교·연락처·시트 ID·웹앱 주소) 없음. 이름은 가상의 'Joon'만 사용.
 */
(function () {
  'use strict';

  var STAGES = [
    { n: 1, name: '집안 육아', month: 1, scene: 'entry', emoji: '🏠', color: '#3182F6', tint: '#E8F1FF',
      tagline: '아침부터 잠자리까지, 집에서 쓰는 말' },
    { n: 2, name: '외출 · 마트 · 식당', month: 2, scene: 'market', emoji: '🛒', color: '#00A05A', tint: '#E6F7EF',
      tagline: '밖으로 나가면 바로 쓰는 말' },
    { n: 3, name: '학교 · 유치원', month: 3, scene: 'school', emoji: '🏫', color: '#E08C00', tint: '#FFF4E0',
      tagline: '선생님과 나누는 등하원·생활 이야기' },
    { n: 4, name: '병원 · 생활행정', month: 4, scene: 'clinic', emoji: '🏥', color: '#F04452', tint: '#FFECEE',
      tagline: '아플 때, 고장 났을 때, 돈이 걸릴 때' },
    { n: 5, name: '감정 · 이유 · 스몰토크', month: 5, scene: 'talk', emoji: '💬', color: '#7C5CFC', tint: '#F0ECFF',
      tagline: '마음을 말로 풀어 주는 말' },
    { n: 6, name: '멀티턴 롤플레이', month: 6, scene: 'play', emoji: '🎭', color: '#00A5A5', tint: '#E5F6F6',
      tagline: '두세 마디 주고받는 진짜 대화' }
  ];

  var PATTERNS = [
    { id: 'put', group: '동사', head: 'put', ko: '놓다 · 두다', tone: 'blue',
      lines: [
        { en: 'Put your shoes on.', ko: '신발 신어.' },
        { en: 'Put your toys away.', ko: '장난감 치워.' },
        { en: 'Put it back where it was.', ko: '제자리에 놔.' }
      ],
      tip: 'put on(입다) / put away(치우다) / put back(제자리에) — 방향 부사가 뜻을 바꿔요. 대명사는 put it on처럼 사이에 넣습니다.' },
    { id: 'get', group: '동사', head: 'get', ko: '얻다 · 되다', tone: 'blue',
      lines: [
        { en: 'Time to get up.', ko: '일어날 시간이야.' },
        { en: 'Is he getting along with the other kids?', ko: '친구들이랑 잘 지내나요?' },
        { en: "Don't get too close — you'll get hurt.", ko: '너무 가까이 가지 마, 다쳐.' }
      ],
      tip: 'get은 "손에 넣다"에서 "어떤 상태가 되다"까지 넓게 쓰여요. get up / get along with / get hurt 세트로 익히면 편합니다.' },
    { id: 'take', group: '동사', head: 'take', ko: '잡다 · 데려가다', tone: 'blue',
      lines: [
        { en: 'Let me take a look.', ko: '제가 한번 볼게요.' },
        { en: 'Take a big breath.', ko: '크게 숨 쉬어.' },
        { en: 'Take your shoes off inside.', ko: '집 안에서는 신발 벗어.' }
      ],
      tip: '진료·수리 현장에서 take a look은 거의 공식처럼 쓰입니다. 반대로 take off는 벗다/출발하다 두 뜻이 있어요.' },
    { id: 'let', group: '동사', head: 'let', ko: '~하게 두다', tone: 'blue',
      lines: [
        { en: "Let's just get one today.", ko: '오늘은 하나만 사자.' },
        { en: 'Let me help you with that.', ko: '내가 도와줄게.' },
        { en: 'Let it go, sweetie.', ko: '그냥 놔두자, 얘야.' }
      ],
      tip: "Let's = we should(같이 하자), Let me = I will(내가 할게). 아이와 함께 할 일을 정할 때 가장 부드러운 표현이에요." },
    { id: 'keep', group: '동사', head: 'keep', ko: '계속 ~하다 · 두다', tone: 'blue',
      lines: [
        { en: 'Keep your voice down, please.', ko: '목소리 낮춰 줄래?' },
        { en: 'Keep an eye on him for a second.', ko: '잠깐만 아이 좀 봐 주세요.' },
        { en: 'Keep going — you almost got it.', ko: '계속해 봐, 거의 다 됐어.' }
      ],
      tip: 'keep + 동사ing는 "계속 ~하다", keep an eye on은 "지켜보다". 칭찬할 때 keep going 한마디가 큰 힘이 됩니다.' },
    { id: 'make', group: '동사', head: 'make', ko: '만들다 · ~하게 하다', tone: 'blue',
      lines: [
        { en: 'Could you make this less spicy, please?', ko: '이거 덜 맵게 해 주실 수 있나요?' },
        { en: 'Make sure he drinks some water.', ko: '물 좀 마시게 해 주세요.' },
        { en: 'You made my day!', ko: '네 덕분에 기분 좋아졌어!' }
      ],
      tip: 'make + 목적어 + 형용사(less spicy / happy) 형태가 실전에서 자주 나옵니다. make sure은 "꼭 ~하게 하다".' },
    { id: 'turn', group: '동사', head: 'turn', ko: '돌리다 · 켜고 끄다', tone: 'blue',
      lines: [
        { en: 'Turn off the TV, please.', ko: 'TV 좀 꺼 줘.' },
        { en: 'Turn the light on.', ko: '불 켜.' },
        { en: 'Turn around — I\'ll put your coat on.', ko: '돌아봐, 코트 입혀 줄게.' }
      ],
      tip: '켜고 끄는 건 turn on / turn off. 스위치가 아니라 기기를 목적어로 씁니다(open the TV ✗).' },
    { id: 'give', group: '동사', head: 'give', ko: '주다', tone: 'blue',
      lines: [
        { en: 'Give me a minute, okay?', ko: '1분만 기다려 줄래?' },
        { en: 'Give it back to your sister.', ko: '동생한테 돌려줘.' },
        { en: 'Can you give me a hand?', ko: '좀 도와줄래?' }
      ],
      tip: 'give me a minute/second는 "잠깐만"의 가장 흔한 말. give me a hand은 "도와줘"라는 뜻이에요.' },
    { id: 'go_come', group: '동사', head: 'go / come', ko: '가다 · 오다', tone: 'blue',
      lines: [
        { en: 'Go wash your hands.', ko: '손 씻고 와.' },
        { en: 'Come here, sweetie.', ko: '이리 와, 얘야.' },
        { en: 'Hop in the cart.', ko: '카트에 타.' }
      ],
      tip: 'go + 동사원형은 "가서 ~해"(go wash), come here은 "이리 와". 한국어 "씻고 와"를 go wash로 뒤집어 말하는 게 포인트.' },
    { id: 'wait_hold', group: '동사', head: 'wait / hold', ko: '기다리다 · 잡다', tone: 'blue',
      lines: [
        { en: 'Hold my hand.', ko: '손 잡아.' },
        { en: 'Can you wait a minute?', ko: '잠깐만 기다려 줄래?' },
        { en: 'Stay right next to me.', ko: '내 옆에 딱 붙어 있어.' }
      ],
      tip: '차·사람 많은 곳에서는 Hold my hand / Stay with me가 짧고 확실합니다. wait for me는 "나를 기다려".' },
    { id: 'can_could', group: '동사', head: 'can / could', ko: '~해 줄래요?', tone: 'blue',
      lines: [
        { en: 'Can you put your shoes on?', ko: '신발 신어 줄래?' },
        { en: 'Could you take a look?', ko: '한번 봐 주실 수 있나요?' },
        { en: 'Could I get a bag, please?', ko: '봉투 하나 주시겠어요?' }
      ],
      tip: 'Can you는 가족·친구에게, Could you는 낯선 사람·가게에서. Could I get ~은 주문할 때 가장 무난한 공식입니다.' },
    { id: 'do_you', group: '표현', head: 'Do you ~?', ko: '~하세요?', tone: 'indigo',
      lines: [
        { en: 'Do you have this in kids\' size?', ko: '이거 아이 사이즈로 있나요?' },
        { en: 'Do you take this insurance?', ko: '이 보험 받아 주시나요?' },
        { en: 'Do you have a minute?', ko: '잠깐 시간 있으세요?' }
      ],
      tip: '가게·병원에서 "되나요?"는 대부분 Do you have / Do you take로 끝납니다. Is it possible은 조금 딱딱해요.' },
    { id: 'time_to', group: '표현', head: 'Time to ~', ko: '~할 시간', tone: 'indigo',
      lines: [
        { en: 'Time to get up.', ko: '일어날 시간이야.' },
        { en: 'Time for bed.', ko: '잘 시간이야.' },
        { en: "It's time to go.", ko: '갈 시간이야.' }
      ],
      tip: '동사가 오면 Time to + 동사, 명사가 오면 Time for + 명사. 아이에게 예고해 주는 말로 매일 씁니다.' },
    { id: 'dont', group: '표현', head: "Don't ~", ko: '~하지 마', tone: 'indigo',
      lines: [
        { en: "Don't run in the hallway.", ko: '복도에서 뛰지 마.' },
        { en: "Don't touch that — it's hot.", ko: '그거 만지지 마, 뜨거워.' },
        { en: 'No jumping on the bed.', ko: '침대에서 뛰지 마.' }
      ],
      tip: '금지 뒤에는 꼭 이유를 붙이세요. "Don\'t ~ — you\'ll get hurt."가 훈육에서 훨씬 잘 먹힙니다.' },
    { id: 'would_like', group: '표현', head: "I'd like / I'll", ko: '~하고 싶어요 / ~할게요', tone: 'indigo',
      lines: [
        { en: "I'd like to return this.", ko: '이거 환불하고 싶어요.' },
        { en: "I'd like to open an account.", ko: '계좌를 만들고 싶어요.' },
        { en: "We'll pay by card.", ko: '카드로 계산할게요.' }
      ],
      tip: 'I want보다 I\'d like가 훨씬 공손하고 자연스러워요. 계산·예약은 We\'ll ~로 짧게 말합니다.' },
    { id: 'will', group: '표현', head: "I'll / won't", ko: '~할게요 · ~하지 않을게요', tone: 'indigo',
      lines: [
        { en: "I'll be a little late for pickup.", ko: '데리러 조금 늦게 갈게요.' },
        { en: "Joon won't be in today.", ko: '준이는 오늘 못 가요.' },
        { en: "I'll get back to you.", ko: '다시 연락드릴게요.' }
      ],
      tip: 'I\'ll은 그 자리에서 하는 약속·의지, won\'t는 “않을 것이다”. 학교에 결석·지각을 알릴 때 이 두 개면 충분합니다.' },
    { id: 'how_about', group: '표현', head: 'How about ~?', ko: '~하는 게 어때?', tone: 'indigo',
      lines: [
        { en: 'How about this — you pick one.', ko: '이렇게 하자, 하나 골라.' },
        { en: 'How about we go outside?', ko: '밖에 나가 볼까?' },
        { en: 'How about a story before bed?', ko: '자기 전에 책 읽을까?' }
      ],
      tip: '아이와 협상할 때 윽박지르지 않고 선택지를 주는 표현. How about we + 동사 형태도 자주 씁니다.' },
    { id: 'because', group: '표현', head: 'because / so', ko: '왜냐하면 · 그래서', tone: 'indigo',
      lines: [
        { en: "We can't go now because it's raining.", ko: '지금은 비 와서 못 가.' },
        { en: 'Hurry up, or we\'ll be late.', ko: '서둘러, 늦겠어.' },
        { en: "He's upset because we changed activities.", ko: '활동이 바뀌어서 속상했대요.' }
      ],
      tip: '이유를 붙이는 순간 대화가 됩니다. because(왜냐하면), so(그래서), or(안 그러면) 세 개만 써도 충분해요.' },
    { id: 'how_feel', group: '표현', head: 'How ~?', ko: '어땠어요?', tone: 'indigo',
      lines: [
        { en: 'How did his day go?', ko: '오늘 하루 어땠어요?' },
        { en: 'How are you feeling now?', ko: '지금 기분이 어때?' },
        { en: 'What happened?', ko: '무슨 일 있었어요?' }
      ],
      tip: 'How was your day?는 아이에게도, 선생님께도 쓰는 만능 질문. How did his day go?는 조금 더 정중합니다.' },
    { id: 'tag', group: '표현', head: '~, isn\'t it?', ko: '그렇죠?', tone: 'indigo',
      lines: [
        { en: 'Lovely weather today, isn\'t it?', ko: '오늘 날씨 좋네요, 그렇죠?' },
        { en: 'They grow up so fast, don\'t they?', ko: '아이들이 금방 크네요, 그렇죠?' },
        { en: 'Nice playground, isn\'t it?', ko: '놀이터 좋네요, 그렇죠?' }
      ],
      tip: '영국·호주 이웃과의 스몰토크는 이 짧은 되묻기로 시작합니다. 앞 문장이 be동사면 isn\'t it, 일반동사면 don\'t they.' },
    { id: 'where_is', group: '표현', head: 'Where is / Is there', ko: '어디예요? · 있나요?', tone: 'indigo',
      lines: [
        { en: "Where's the restroom?", ko: '화장실이 어디예요?' },
        { en: 'Is there a playground around here?', ko: '근처에 놀이터 있어요?' },
        { en: 'Where do I pay?', ko: '어디서 계산해요?' }
      ],
      tip: '호주에서는 restroom보다 toilet이 자연스러워요. Is there ~ around here?는 동네를 처음 볼 때 꼭 쓰게 됩니다.' },
    { id: 'has', group: '표현', head: 'He has / He\'s', ko: '아이 상태 말하기', tone: 'indigo',
      lines: [
        { en: 'He has a bad cough.', ko: '기침이 심해요.' },
        { en: "He's had a fever since last night.", ko: '어젯밤부터 열이 나요.' },
        { en: "He's allergic to peanuts.", ko: '땅콩 알레르기가 있어요.' }
      ],
      tip: '증상은 He has + 명사, 성질은 He is + 형용사. since last night처럼 시작 시점을 붙이면 병원에서 설명이 빨라집니다.' },
    { id: 'working', group: '표현', head: "isn't working", ko: '고장 났어요', tone: 'indigo',
      lines: [
        { en: "The washing machine isn't working.", ko: '세탁기가 안 돌아가요.' },
        { en: "The boiler isn't working.", ko: '보일러가 안 돼요.' },
        { en: 'It won\'t turn on.', ko: '켜지지가 않아요.' }
      ],
      tip: 'broken보다 isn\'t working이 부드럽고 통합니다. 수리 요청엔 Could you take a look?를 붙이세요.' },
    { id: 'should', group: '표현', head: 'should', ko: '~해야 해요', tone: 'indigo',
      lines: [
        { en: 'What should I send with him tomorrow?', ko: '내일 뭐 챙겨 보내야 해요?' },
        { en: 'How often should he take this?', ko: '이 약 하루 몇 번 먹여요?' },
        { en: 'You should get some rest.', ko: '좀 쉬어야 해.' }
      ],
      tip: '내가 뭘 해야 하는지 물을 때 What should I ~?가 정확합니다. must는 강제, should는 권장이에요.' },
    { id: 'praise', group: '표현', head: 'You did it!', ko: '칭찬하기', tone: 'indigo',
      lines: [
        { en: 'You did it all by yourself!', ko: '혼자서 다 했네!' },
        { en: "I'm so proud of you.", ko: '정말 자랑스러워.' },
        { en: 'Good try — let\'s do it again.', ko: '잘했어, 한 번 더 해 보자.' }
      ],
      tip: 'Good job만 반복하면 힘이 약해요. "You + 구체적 행동"으로 칭찬하면 아이가 무엇을 잘했는지 압니다.' },
    { id: 'sorry_thanks', group: '표현', head: 'Sorry / Thanks', ko: '사과 · 감사', tone: 'indigo',
      lines: [
        { en: "I'm sorry I got so upset.", ko: '너무 화를 냈어, 미안해.' },
        { en: 'Thanks for letting me know.', ko: '알려 주셔서 감사해요.' },
        { en: 'Thanks for looking after him.', ko: '잘 챙겨 주셔서 감사해요.' }
      ],
      tip: 'Thanks for + 동사ing가 가장 자연스러운 감사 표현. 사과에는 무엇에 대한 사과인지(I\'m sorry I ~)를 붙이세요.' },
    { id: 'intro', group: '표현', head: "I'm ~ / We just", ko: '자기소개', tone: 'indigo',
      lines: [
        { en: "I'm Joon's mom.", ko: '저는 준 엄마예요.' },
        { en: 'We just moved here last month.', ko: '저희 지난달에 이사 왔어요.' },
        { en: "We're from Korea.", ko: '한국에서 왔어요.' }
      ],
      tip: '새 동네·새 학교에서 첫 한마디는 I\'m + 아이 이름 + \'s mom/dad. 우리끼리는 "엄마"지만 영어로는 아이를 기준으로 소개합니다.' },
    { id: 'order', group: '표현', head: '~, please', ko: '주문 공식', tone: 'indigo',
      lines: [
        { en: 'One iced Americano and a milk for the little one, please.', ko: '아이스 아메리카노 하나랑 아이 우유 주세요.' },
        { en: 'Four waters and one juice, please.', ko: '물 네 잔이랑 주스 하나 주세요.' },
        { en: 'Could we get the bill, please?', ko: '계산서 주시겠어요?' }
      ],
      tip: '주문은 "수량 + 물건 + please" 순서면 됩니다. 아이 것은 for the little one이라고 하면 알아듣습니다.' }
  ];

  var QUESTS = [
    /* ══ Stage 1 · 집안 육아 ══════════════════════════════ */
    {
      id: 's1-01', stage: 1, scene: 'entry', emoji: '👟', level: 'warm',
      title: '현관문 앞 5분 전',
      ko: '신발 신어. 지금 나가야 해.',
      en: ["Put your shoes on. We're leaving now.", 'Shoes on, honey — time to go.'],
      pattern: 'put', extra: ['wear', 'off'],
      tip: "‘신발 신어’는 put your shoes on. wear는 이미 신고 있는 ‘상태’라서 시킬 때 쓰면 어색해요.",
      variant: { line: 'Put your __ on.', options: ['coat', 'hat', 'socks'], note: '옷가지로 바꿔 말하기' }
    },
    {
      id: 's1-02', stage: 1, scene: 'bed', emoji: '🌞', level: 'warm',
      title: '이불 속 7시 30분',
      ko: '일어나, 아침이야.',
      en: ['Time to get up, sleepyhead.', "Rise and shine — it's morning!"],
      pattern: 'time_to', extra: ['wake', 'down'],
      tip: 'sleepyhead는 잠꾸러기라는 다정한 별명. 아이를 깨울 때 “Time to get up”이 가장 자연스러워요.',
      variant: { line: 'Time to get __.', options: ['dressed', 'moving', 'going'], note: '아침 준비로 이어 말하기' }
    },
    {
      id: 's1-03', stage: 1, scene: 'meal', emoji: '🥣', level: 'core',
      title: '아침 식탁, 밥그릇',
      ko: '밥 다 먹었으면 그릇 싱크대에 갖다 놔.',
      en: ["When you're done, put your bowl in the sink.", 'All finished? Bowl in the sink, please.'],
      pattern: 'put', extra: ['on', 'the table'],
      tip: "‘다 먹었으면’은 When you're done이 딱 맞아요. If you finish는 조건처럼 들려서 조금 딱딱합니다.",
      variant: { line: 'Put your __ in the sink.', options: ['plate', 'cup', 'spoon'], note: '식기 이름 바꾸기' }
    },
    {
      id: 's1-04', stage: 1, scene: 'entry', emoji: '🧸', level: 'core',
      title: '거실 장난감 폭탄',
      ko: '장난감 좀 치워 줄래? 이제 잘 시간이야.',
      en: ['Can you put your toys away? It\'s bedtime.', 'Toys away, please — time for bed.'],
      pattern: 'put', extra: ['up', 'clean'],
      listen: { en: "I don't want to! It's not fair!", ko: '아이가 장난감을 안 치우겠다고 버텨요. 다정하게 받아쳐 보세요.' },
      tip: 'put away는 ‘치우다’의 기본. clean up은 방 전체를 청소할 때라 장난감엔 put away가 정확해요.',
      variant: { line: 'Can you put your __ away?', options: ['books', 'blocks', 'clothes'], note: '물건 바꿔 말하기' }
    },
    {
      id: 's1-05', stage: 1, scene: 'bed', emoji: '🛏️', level: 'core',
      title: '잠자리 8시, 불 끄기',
      ko: '이제 잘 시간이야. 불 끌게.',
      en: ["It's bedtime. I'm turning off the light.", 'Time for bed — lights out.'],
      pattern: 'time_to', extra: ['sleep', 'on'],
      tip: 'lights out은 “불 끈다”는 짧은 관용 표현. 아이가 무서워하면 I\'ll leave the door open a little를 붙여 주세요.',
      variant: { line: "I'm turning off the __.", options: ['light', 'TV', 'fan'], note: '무엇을 끄는지 바꾸기' }
    },
    {
      id: 's1-06', stage: 1, scene: 'entry', emoji: '🧼', level: 'warm',
      title: '저녁 먹기 전 손 씻기',
      ko: '손 씻고 와. 밥 먹기 전에.',
      en: ['Go wash your hands before dinner.', 'Hands first — go wash them, please.'],
      pattern: 'go_come', extra: ['clean', 'wash'],
      tip: '한국어 “씻고 와”는 영어로 go wash(가서 씻어). come wash라고 하면 반대로 들려요.',
      variant: { line: 'Go wash your __.', options: ['face', 'hands', 'feet'], note: '씻는 부위 바꾸기' }
    },
    {
      id: 's1-07', stage: 1, scene: 'entry', emoji: '🏃', level: 'warm',
      title: '복도에서 뛰지 마',
      ko: '복도에서 뛰지 마. 넘어져.',
      en: ["Don't run in the hallway — you'll trip.", 'Walking feet inside, please.'],
      pattern: 'dont', extra: ['walk', 'outside'],
      tip: '“Walking feet”는 유치원에서 쓰는 부드러운 지시. Don\'t run에는 이유(you\'ll trip)를 붙이면 잘 따라요.',
      variant: { line: "Don't __ in the hallway.", options: ['shout', 'jump', 'push'], note: '금지 동작 바꾸기' }
    },
    {
      id: 's1-08', stage: 1, scene: 'entry', emoji: '📺', level: 'core',
      title: 'TV 끄고 이리 와',
      ko: 'TV 그만 보고 이리 와.',
      en: ['Turn off the TV and come here.', 'TV off, please — come sit with me.'],
      pattern: 'turn', extra: ['close', 'go'],
      tip: 'TV를 끄는 건 turn off the TV. close the TV는 영어로 쓰지 않아요.',
      variant: { line: 'Turn off the __ and come here.', options: ['tablet', 'radio', 'game'], note: '기기 바꾸기' }
    },
    {
      id: 's1-09', stage: 1, scene: 'street', emoji: '🤝', level: 'warm',
      title: '주차장, 손잡기',
      ko: '손 잡아. 차 조심.',
      en: ['Hold my hand. Watch out for cars.', 'Hand, please — cars are coming.'],
      pattern: 'wait_hold', extra: ['catch', 'look'],
      tip: 'Watch out for ~는 “~조심해”의 기본형. 차가 많은 곳에선 Hold my hand가 가장 빠르게 먹힙니다.',
      variant: { line: 'Watch out for __.', options: ['bikes', 'the stairs', 'the dog'], note: '조심할 대상 바꾸기' }
    },
    {
      id: 's1-10', stage: 1, scene: 'entry', emoji: '⏰', level: 'apply',
      title: '등교 10분 전',
      ko: '서둘러, 늦겠어.',
      en: ["Hurry up, or we'll be late.", "Let's hustle — we're running late."],
      pattern: 'because', extra: ['early', 'slow'],
      tip: 'or we\'ll be late는 “안 그러면 늦어”. be late 앞에는 관사 없이 쓰는 게 자연스러워요.',
      variant: { line: "Hurry up, or we'll be __.", options: ['late', 'in trouble', 'left behind'], note: '결과 붙여 말하기' }
    },
    {
      id: 's1-11', stage: 1, scene: 'meal', emoji: '🍪', level: 'apply',
      title: '간식 하나 남았을 때',
      ko: '동생이랑 나눠 먹어.',
      en: ['Share with your little sister.', 'Half for you, half for her — share, please.'],
      pattern: 'give', extra: ['give', 'eat'],
      tip: 'share with + 사람. “동생”은 little sister/brother, 막내는 the youngest라고 합니다.',
      variant: { line: 'Share with your __.', options: ['brother', 'friend', 'cousin'], note: '상대 바꾸기' }
    },
    {
      id: 's1-12', stage: 1, scene: 'entry', emoji: '🧹', level: 'apply',
      title: '쓴 물건 제자리에',
      ko: '쓴 물건은 제자리에 놔.',
      en: ['Put it back where it belongs.', 'Everything goes back in its place, please.'],
      pattern: 'put', extra: ['away', 'there'],
      tip: 'where it belongs는 “있어야 할 자리”. put it back처럼 대명사는 put과 back 사이에 넣어요.',
      variant: { line: 'Put it back __.', options: ['on the shelf', 'in the box', 'where you found it'], note: '장소 붙이기' }
    },

    /* ══ Stage 2 · 외출 · 마트 · 식당 ═════════════════════ */
    {
      id: 's2-01', stage: 2, scene: 'market', emoji: '🛒', level: 'warm',
      title: '과자 코너 위기',
      ko: '오늘은 안 돼. 집에 아직 있어.',
      en: ['Not today — we still have some at home.', "Let's save it for next time, okay?"],
      pattern: 'dont', extra: ['buy', 'here'],
      listen: { en: 'Mum, can I get this? Please, please!', ko: '아이가 과자를 집으며 조릅니다. 오늘은 안 된다고 받아쳐 보세요.' },
      tip: '아이 요청을 딱 자르지 않고 “Not today”로 문을 열어 두면 울음이 줄어요. still have some at home이 이유가 됩니다.',
      variant: { line: 'Not today — we still have some __.', options: ['at home', 'in the car', 'in the cupboard'], note: '장소 바꾸기' }
    },
    {
      id: 's2-02', stage: 2, scene: 'market', emoji: '🍭', level: 'core',
      title: '하나만 고르기',
      ko: '오늘은 하나만 사자.',
      en: ["Let's just get one today.", 'You can pick one — just one, okay?'],
      pattern: 'let', extra: ['buy', 'two'],
      tip: "Let's just get one은 “그냥 하나만 사자”는 부드러운 제안. just가 “그냥/딱”의 느낌을 살려 줍니다.",
      variant: { line: "Let's just get __ today.", options: ['two', 'this one', 'the small one'], note: '수량 바꾸기' }
    },
    {
      id: 's2-03', stage: 2, scene: 'market', emoji: '☕', level: 'core',
      title: '카페 카운터',
      ko: '아이스 아메리카노 하나랑 아이 우유 주세요.',
      en: ['One iced Americano and a milk for the little one, please.', 'An iced Americano and a kids\' milk, please.'],
      pattern: 'order', extra: ['give', 'big'],
      tip: '주문은 “수량 + 메뉴 + please”. 아이 것은 a milk for the little one처럼 말하면 사이즈를 몰라도 통합니다.',
      variant: { line: 'One iced Americano and a __ for the little one, please.', options: ['hot chocolate', 'babyccino', 'water'], note: '아이 음료 바꾸기' }
    },
    {
      id: 's2-04', stage: 2, scene: 'market', emoji: '🍜', level: 'core',
      title: '덜 맵게 부탁하기',
      ko: '이거 덜 맵게 해 주실 수 있나요?',
      en: ['Could you make this less spicy, please?', 'Is it possible to make this mild?'],
      pattern: 'make', extra: ['cook', 'more'],
      tip: 'less spicy가 “덜 맵게”. mild는 맵지 않은 정도를 말할 때 식당에서 잘 통합니다.',
      variant: { line: 'Could you make this less __, please?', options: ['salty', 'sweet', 'hot'], note: '맛 조절 바꾸기' }
    },
    {
      id: 's2-05', stage: 2, scene: 'market', emoji: '💳', level: 'warm',
      title: '계산대에서',
      ko: '카드로 계산할게요.',
      en: ["We'll pay by card.", 'Card, please.'],
      pattern: 'would_like', extra: ['cash', 'money'],
      tip: 'pay by card가 정확한 표현. “카드 될까요?”라고 물을 땐 Do you take card?라고 해요.',
      variant: { line: "We'll pay by __.", options: ['cash', 'phone', 'card'], note: '결제 수단 바꾸기' }
    },
    {
      id: 's2-06', stage: 2, scene: 'market', emoji: '🚻', level: 'warm',
      title: '화장실이 급해요',
      ko: '화장실이 어디예요?',
      en: ["Where's the restroom?", 'Excuse me — where\'s the toilet?'],
      pattern: 'where_is', extra: ['what', 'here'],
      tip: '호주·영국에서는 toilet, 미국에서는 restroom/bathroom. 아이와 함께면 Where can we wash hands?도 좋아요.',
      variant: { line: "Where's the __?", options: ['lift', 'exit', 'baby room'], note: '찾는 장소 바꾸기' }
    },
    {
      id: 's2-07', stage: 2, scene: 'street', emoji: '😱', level: 'apply',
      title: '아이가 안 보여요',
      ko: '아이가 안 보여요. 도와주세요!',
      en: ["I can't find my son. Can you help me?", "I've lost my little boy — please help!"],
      pattern: 'can_could', extra: ['see', 'me'],
      tip: 'I can\'t find ~가 가장 빨리 통합니다. I lost는 “잃어버렸다”로 들려 당황한 느낌이 강해요.',
      variant: { line: "I can't find my __.", options: ['daughter', 'bag', 'phone'], note: '찾는 대상 바꾸기' }
    },
    {
      id: 's2-08', stage: 2, scene: 'market', emoji: '🛍️', level: 'core',
      title: '봉투 하나 주세요',
      ko: '봉투 하나 주시겠어요?',
      en: ['Could I get a bag, please?', 'A bag would be great, thanks.'],
      pattern: 'can_could', extra: ['take', 'give'],
      tip: '가게에서 “~주시겠어요”는 Could I get ~, please?가 가장 무난합니다.',
      variant: { line: 'Could I get a __, please?', options: ['receipt', 'fork', 'box'], note: '요청 물건 바꾸기' }
    },
    {
      id: 's2-09', stage: 2, scene: 'market', emoji: '👕', level: 'core',
      title: '아이 옷 사이즈',
      ko: '이거 아이 사이즈로 있나요?',
      en: ["Do you have this in kids' size?", 'Is this available in a smaller size for kids?'],
      pattern: 'do_you', extra: ['big', 'child'],
      tip: "kids' size 또는 children's size. 신발은 kids' size 10처럼 숫자로 말하는 게 빠릅니다.",
      variant: { line: "Do you have this in __?", options: ['a bigger size', 'another colour', 'kids\' size'], note: '옵션 바꾸기' }
    },
    {
      id: 's2-10', stage: 2, scene: 'street', emoji: '🚶', level: 'apply',
      title: '사람 많은 거리',
      ko: '뛰지 말고 내 옆에 있어.',
      en: ['Stay right next to me, okay?', "Don't run off — hold my hand."],
      pattern: 'wait_hold', extra: ['walk', 'behind'],
      listen: { en: 'Wait for me! Wait!', ko: '아이가 뒤에서 부릅니다. 옆에 붙어 있으라고 받아쳐 보세요.' },
      tip: 'run off는 “저 멀리 뛰어가다”. Stay right next to me가 가장 또렷한 지시예요.',
      variant: { line: 'Stay right next to __.', options: ['me', 'Dad', 'the pram'], note: '붙어 있을 대상 바꾸기' }
    },
    {
      id: 's2-11', stage: 2, scene: 'market', emoji: '🧺', level: 'warm',
      title: '카트에 타기',
      ko: '카트에 타.',
      en: ['Hop in the cart.', 'Up you go — into the cart.'],
      pattern: 'go_come', extra: ['sit', 'down'],
      tip: 'Hop in은 “가볍게 올라타다”. 아이를 들며 Up you go라고 하면 자연스러운 놀이 말이 돼요.',
      variant: { line: 'Hop in the __.', options: ['car', 'bath', 'pram'], note: '탈 것 바꾸기' }
    },
    {
      id: 's2-12', stage: 2, scene: 'market', emoji: '🥤', level: 'apply',
      title: '시식 코너',
      ko: '이거 맛볼 수 있어요?',
      en: ['Can we try a sample?', 'Is it okay if we try one?'],
      pattern: 'can_could', extra: ['eat', 'buy'],
      tip: 'try a sample이 “시식해 보다”. Is it okay if we ~?는 아이와 함께일 때 특히 공손하게 들려요.',
      variant: { line: 'Can we try a __?', options: ['sample', 'piece', 'little bit'], note: '양 바꾸기' }
    },
    /* ══ Stage 3 · 학교 · 유치원 ═════════════════════════ */
    {
      id: 's3-01', stage: 3, scene: 'school', emoji: '👋', level: 'warm',
      title: '첫 등원, 교실 문 앞',
      ko: '안녕하세요, 준 엄마예요. 이번에 전학 왔어요.',
      en: ["Hi, I'm Joon's mom. We just moved here.", "Hello! I'm Joon's mum — we're new here."],
      pattern: 'intro', extra: ['father', 'school'],
      tip: "한국에서 ‘준 엄마’는 영어로 Joon's mom. 내 이름이 아니라 아이 이름을 기준으로 소개하는 게 포인트.",
      variant: { line: "I'm Joon's __.", options: ['dad', 'mum', 'aunt'], note: '보호자 관계 바꾸기' }
    },
    {
      id: 's3-02', stage: 3, scene: 'school', emoji: '🤒', level: 'core',
      title: '아침 7시, 결석 연락',
      ko: '준이가 오늘 아파서 못 갈 것 같아요.',
      en: ["Joon won't be in today — he's not feeling well.", "Joon's unwell, so I'll keep him home today."],
      pattern: 'will', extra: ['go', 'sick'],
      tip: '결석 연락은 won\'t be in today가 가장 명확합니다. not feeling well은 “좀 안 좋아요”의 부드러운 말.',
      variant: { line: "Joon won't be in today — he's not feeling __.", options: ['well', 'good', 'right'], note: '상태 표현 바꾸기' }
    },
    {
      id: 's3-03', stage: 3, scene: 'school', emoji: '🕕', level: 'core',
      title: '하원이 늦어질 때',
      ko: '오늘 조금 늦게 데리러 갈게요.',
      en: ["I'll be a little late for pickup today.", 'Sorry — I might be ten minutes late picking him up.'],
      pattern: 'will', extra: ['take', 'home'],
      tip: 'pickup은 “데리러 가기”. I\'ll be late for pickup이 학교에서 바로 통하는 말이에요.',
      variant: { line: "I'll be a little late for __ today.", options: ['pickup', 'drop-off', 'the meeting'], note: '상황 바꾸기' }
    },
    {
      id: 's3-04', stage: 3, scene: 'school', emoji: '🌈', level: 'warm',
      title: '하원하며 묻기',
      ko: '오늘 하루 어땠어요?',
      en: ['How did his day go today?', 'How was his day?'],
      pattern: 'how_feel', extra: ['was', 'school'],
      tip: 'How did his day go?는 선생님께, How was your day?는 아이에게. his를 넣으면 아이 이야기임이 분명해져요.',
      variant: { line: 'How did his __ go today?', options: ['day', 'morning', 'first day'], note: '하루 범위 바꾸기' }
    },
    {
      id: 's3-05', stage: 3, scene: 'school', emoji: '🤝', level: 'apply',
      title: '친구 관계가 궁금할 때',
      ko: '친구들이랑 잘 지내나요?',
      en: ['Is he getting along with the other kids?', 'Is he making friends okay?'],
      pattern: 'get', extra: ['play', 'well'],
      listen: { en: "He's been a bit quiet today.", ko: '선생님이 조용히 알려 줍니다. 친구 관계를 물어보세요.' },
      tip: 'get along with는 “사이좋게 지내다”. make friends는 “친구를 사귀다”로 조금 다른 뉘앙스예요.',
      variant: { line: 'Is he getting along with the other __?', options: ['kids', 'children', 'boys'], note: '대상 바꾸기' }
    },
    {
      id: 's3-06', stage: 3, scene: 'school', emoji: '🎒', level: 'core',
      title: '내일 준비물',
      ko: '내일 뭐 챙겨 보내야 해요?',
      en: ['What should I send with him tomorrow?', 'Is there anything he needs to bring tomorrow?'],
      pattern: 'should', extra: ['take', 'make'],
      tip: '“챙겨 보내다”는 send with him 또는 bring. 준비물은 대개 things he needs로 풀어 말합니다.',
      variant: { line: 'What should I send with him __?', options: ['tomorrow', 'on Monday', 'for the trip'], note: '시점 바꾸기' }
    },
    {
      id: 's3-07', stage: 3, scene: 'school', emoji: '🥜', level: 'core',
      title: '알레르기 알리기',
      ko: '땅콩 알레르기가 있어요.',
      en: ["He's allergic to peanuts.", "Just so you know, he has a peanut allergy."],
      pattern: 'has', extra: ['allergy', 'nuts'],
      tip: 'be allergic to + 음식. 처음 알릴 때 Just so you know를 붙이면 부담 없이 전달됩니다.',
      variant: { line: "He's allergic to __.", options: ['peanuts', 'dairy', 'eggs'], note: '알레르기 항목 바꾸기' }
    },
    {
      id: 's3-08', stage: 3, scene: 'school', emoji: '🗓️', level: 'apply',
      title: '상담 시간 잡기',
      ko: '잠깐 이야기 나눌 시간 있으세요?',
      en: ['Do you have a minute to talk?', 'Could we find a time to chat this week?'],
      pattern: 'do_you', extra: ['speak', 'when'],
      tip: 'Do you have a minute?은 “잠깐 시간 되세요?”의 표준. 상담을 정식으로 잡을 땐 find a time to chat.',
      variant: { line: 'Do you have a minute to __?', options: ['talk', 'chat', 'catch up'], note: '이야기 방식 바꾸기' }
    },
    {
      id: 's3-09', stage: 3, scene: 'school', emoji: '🙏', level: 'warm',
      title: '챙겨 주셔서 감사',
      ko: '잘 챙겨 주셔서 감사해요.',
      en: ['Thanks for looking after him.', 'Thanks so much for taking care of him.'],
      pattern: 'sorry_thanks', extra: ['help', 'watch'],
      tip: 'Thanks for + 동사ing. look after / take care of 둘 다 “돌보다”이고, 호주·영국은 look after를 더 씁니다.',
      variant: { line: 'Thanks for __ him.', options: ['looking after', 'helping', 'waiting for'], note: '감사 대상 바꾸기' }
    },
    {
      id: 's3-10', stage: 3, scene: 'school', emoji: '📩', level: 'apply',
      title: '연락 남기기',
      ko: '메시지 남겨 주시면 확인할게요.',
      en: ["Leave me a message and I'll get back to you.", 'Just send me a message — I check it in the evening.'],
      pattern: 'will', extra: ['call', 'email'],
      tip: 'get back to you는 “다시 연락드릴게요”. 문자·앱 메시지 모두 message로 통합니다.',
      variant: { line: "Leave me a __ and I'll get back to you.", options: ['message', 'note', 'voicemail'], note: '연락 수단 바꾸기' }
    },
    {
      id: 's3-11', stage: 3, scene: 'school', emoji: '😢', level: 'apply',
      title: '학교 가기 싫다는 아이',
      ko: '준이가 학교 가기 싫어해요.',
      en: ["Joon doesn't want to go to school.", 'He really doesn\'t want to go in today.'],
      pattern: 'dont', extra: ['like', 'no'],
      tip: 'doesn\'t want to는 “하기 싫어하다”. go in은 영국·호주식으로 “등교하다”라는 뜻으로도 씁니다.',
      variant: { line: "Joon doesn't want to go to __.", options: ['school', 'kindy', 'the party'], note: '장소 바꾸기' }
    },

    /* ══ Stage 4 · 병원 · 생활행정 ═══════════════════════ */
    {
      id: 's4-01', stage: 4, scene: 'clinic', emoji: '🌡️', level: 'warm',
      title: '새벽 2시, 열',
      ko: '어젯밤부터 열이 나요.',
      en: ["He's had a fever since last night.", 'He started running a fever last night.'],
      pattern: 'has', extra: ['hot', 'yesterday'],
      tip: 'since last night이 “어젯밤부터 쭉”. 지금까지 이어지면 has had(현재완료)를 씁니다.',
      variant: { line: "He's had a fever since __.", options: ['last night', 'yesterday morning', 'Sunday'], note: '시작 시점 바꾸기' }
    },
    {
      id: 's4-02', stage: 4, scene: 'clinic', emoji: '😷', level: 'core',
      title: '기침과 콧물',
      ko: '기침이 심하고 콧물이 나요.',
      en: ['He has a bad cough and a runny nose.', "He's been coughing a lot and his nose is running."],
      pattern: 'has', extra: ['cold', 'much'],
      listen: { en: 'What seems to be the problem?', ko: '의사가 증상을 묻습니다. 기침과 콧물을 설명해 보세요.' },
      tip: 'runny nose가 “콧물”. cough는 명사(a bad cough)로도 동사로도 씁니다.',
      variant: { line: 'He has a bad __.', options: ['cough', 'headache', 'sore throat'], note: '증상 바꾸기' }
    },
    {
      id: 's4-03', stage: 4, scene: 'clinic', emoji: '📞', level: 'core',
      title: '오늘 진료 가능할까요',
      ko: '오늘 볼 수 있을까요?',
      en: ['Can he be seen today?', 'Is there any chance of an appointment today?'],
      pattern: 'can_could', extra: ['meet', 'go'],
      tip: '진료는 “보다”를 수동으로 써서 Can he be seen today?라고 합니다. 예약은 appointment.',
      variant: { line: 'Can he be seen __?', options: ['today', 'this morning', 'tomorrow'], note: '시점 바꾸기' }
    },
    {
      id: 's4-04', stage: 4, scene: 'clinic', emoji: '💊', level: 'core',
      title: '약 복용법',
      ko: '이 약 하루에 몇 번 먹여요?',
      en: ['How often should he take this?', 'How many times a day does he take it?'],
      pattern: 'should', extra: ['much', 'eat'],
      tip: 'How often이 “얼마나 자주”. 하루 횟수를 물으면 How many times a day가 더 분명해요.',
      variant: { line: 'How often should he __ this?', options: ['take', 'use', 'have'], note: '복용 동사 바꾸기' }
    },
    {
      id: 's4-05', stage: 4, scene: 'clinic', emoji: '🧾', level: 'warm',
      title: '보험 접수',
      ko: '이 보험 받아 주시나요?',
      en: ['Do you take this insurance?', 'Does this insurance work here?'],
      pattern: 'do_you', extra: ['use', 'pay'],
      tip: '병원·약국에서 “보험 되나요?”는 Do you take this insurance?가 가장 무난합니다.',
      variant: { line: 'Do you take this __?', options: ['insurance', 'card', 'voucher'], note: '결제 수단 바꾸기' }
    },
    {
      id: 's4-06', stage: 4, scene: 'clinic', emoji: '🏪', level: 'apply',
      title: '처방전 없이',
      ko: '처방전 없이 살 수 있나요?',
      en: ['Can I get this without a prescription?', 'Is this available over the counter?'],
      pattern: 'can_could', extra: ['buy', 'no'],
      tip: 'over the counter는 “처방전 없이 파는 약”. 약사에게 Can I get this without a prescription?이라고 하면 됩니다.',
      variant: { line: 'Can I get this without a __?', options: ['prescription', 'booking', 'referral'], note: '필요 서류 바꾸기' }
    },
    {
      id: 's4-07', stage: 4, scene: 'clinic', emoji: '🧺', level: 'core',
      title: '세탁기가 안 돌아가요',
      ko: '세탁기가 안 돌아가요.',
      en: ["The washing machine isn't working.", "The washing machine won't start."],
      pattern: 'working', extra: ['run', 'break'],
      tip: 'isn\'t working이 가장 자연스러운 “고장” 표현. won\'t start는 “시동이 안 걸린다”는 느낌.',
      variant: { line: "The __ isn't working.", options: ['dryer', 'dishwasher', 'heater'], note: '가전 바꾸기' }
    },
    {
      id: 's4-08', stage: 4, scene: 'clinic', emoji: '🔁', level: 'core',
      title: '환불하고 싶어요',
      ko: '이거 환불하고 싶어요.',
      en: ["I'd like to return this.", 'Can I get a refund for this, please?'],
      pattern: 'would_like', extra: ['give', 'money'],
      tip: '가게에서 “환불”은 return(반품) 또는 refund(환급). I\'d like to가 I want보다 훨씬 부드러워요.',
      variant: { line: "I'd like to __ this.", options: ['return', 'exchange', 'pay for'], note: '요청 종류 바꾸기' }
    },
    {
      id: 's4-09', stage: 4, scene: 'clinic', emoji: '🔥', level: 'apply',
      title: '보일러가 안 돼요',
      ko: '보일러가 안 돼요. 좀 봐 주실 수 있나요?',
      en: ["The boiler isn't working. Could you take a look?", "Our heating's out — would you mind having a look?"],
      pattern: 'working', extra: ['look', 'fix'],
      tip: 'would you mind + 동사ing는 “~해 주실 수 있나요”의 공손한 형태. 집주인·수리기사에게 딱 맞아요.',
      variant: { line: "The boiler isn't working. Could you __?", options: ['take a look', 'come over', 'call me'], note: '요청 행동 바꾸기' }
    },
    {
      id: 's4-10', stage: 4, scene: 'clinic', emoji: '📦', level: 'warm',
      title: '택배가 안 왔어요',
      ko: '택배가 아직 안 왔어요.',
      en: ["My package hasn't arrived yet.", "I'm still waiting on a delivery."],
      pattern: 'has', extra: ['come', 'not'],
      tip: '아직 안 왔다는 hasn\'t arrived yet. yet을 빼면 “안 왔다”로 끝나 버려요.',
      variant: { line: "My __ hasn't arrived yet.", options: ['package', 'order', 'parcel'], note: '물건 바꾸기' }
    },
    {
      id: 's4-11', stage: 4, scene: 'clinic', emoji: '🏦', level: 'core',
      title: '은행 창구',
      ko: '계좌를 만들고 싶어요.',
      en: ["I'd like to open an account.", 'Can I set up a bank account here?'],
      pattern: 'would_like', extra: ['make', 'money'],
      tip: '계좌는 open an account(개설하다). make an account는 어색하게 들립니다.',
      variant: { line: "I'd like to open a(n) __.", options: ['account', 'savings account', 'joint account'], note: '계좌 종류 바꾸기' }
    },
    {
      id: 's4-12', stage: 4, scene: 'clinic', emoji: '🚑', level: 'apply',
      title: '긴급 상황',
      ko: '구급차 불러 주세요!',
      en: ['Call an ambulance, please!', 'We need an ambulance — quickly!'],
      pattern: 'can_could', extra: ['phone', 'doctor'],
      tip: '호주는 000, 미국은 911, 영국은 999. 다급할 땐 Call an ambulance!가 가장 짧고 확실합니다.',
      variant: { line: 'Call __, please!', options: ['an ambulance', 'the police', 'a doctor'], note: '긴급 대상 바꾸기' }
    },
    /* ══ Stage 5 · 감정 · 이유 · 스몰토크 ══════════════ */
    {
      id: 's5-01', stage: 5, scene: 'talk', emoji: '😭', level: 'warm',
      title: '마트 바닥에 드러누운 아이',
      ko: '왜 우는지 말해 줄래?',
      en: ['Can you tell me why you\'re crying?', 'Hey, take a breath — tell me what\'s wrong.'],
      pattern: 'how_feel', extra: ['what', 'sad'],
      listen: { en: 'I want it now! Now!', ko: '아이가 바닥에 드러누워 울어요. 왜 우는지 물어보세요.' },
      tip: 'why you\'re crying은 아이를 다그치는 느낌이 있을 수 있어요. take a breath를 앞에 두면 부드러워집니다.',
      variant: { line: 'Can you tell me why you\'re __?', options: ['crying', 'upset', 'angry'], note: '감정 바꾸기' }
    },
    {
      id: 's5-02', stage: 5, scene: 'talk', emoji: '🫂', level: 'core',
      title: '많이 속상했구나',
      ko: '많이 속상했구나.',
      en: ['That must have been really upsetting.', 'That sounds really hard, sweetheart.'],
      pattern: 'how_feel', extra: ['sad', 'angry'],
      tip: 'That must have been ~은 “그랬겠구나” 하고 감정을 받아 주는 말. 해결책보다 먼저 나와야 합니다.',
      variant: { line: 'That must have been really __.', options: ['scary', 'frustrating', 'disappointing'], note: '감정 형용사 바꾸기' }
    },
    {
      id: 's5-03', stage: 5, scene: 'talk', emoji: '⚠️', level: 'core',
      title: '뜨거운 냄비, 이유 설명',
      ko: '그거 만지면 안 돼. 뜨거워서 다칠 수 있어.',
      en: ["Don't touch that — it's hot and you could get hurt.", 'That\'s hot, so we keep our hands away.'],
      pattern: 'because', extra: ['burn', 'danger'],
      tip: '금지 + 이유 + 결과를 한 문장에 담으면 훈육이 설명이 됩니다. could get hurt가 “다칠 수 있어”.',
      variant: { line: 'Don\'t touch that — it\'s __.', options: ['hot', 'sharp', 'dirty'], note: '위험 요소 바꾸기' }
    },
    {
      id: 's5-04', stage: 5, scene: 'talk', emoji: '🌟', level: 'warm',
      title: '혼자서 해냈네',
      ko: '혼자서 다 했네! 대단하다.',
      en: ['You did it all by yourself — I\'m proud of you.', 'Look at you! You did the whole thing on your own.'],
      pattern: 'praise', extra: ['alone', 'good'],
      tip: 'by yourself는 “혼자서”. I\'m proud of you는 한국어 “자랑스러워”보다 일상적으로 훨씬 자주 쓰입니다.',
      variant: { line: 'You did it all by __!', options: ['yourself', 'yourself, honey', 'yourself — well done'], note: '칭찬 마무리 바꾸기' }
    },
    {
      id: 's5-05', stage: 5, scene: 'talk', emoji: '🙇', level: 'apply',
      title: '내가 화를 냈을 때',
      ko: '미안해, 엄마가 너무 화를 냈어.',
      en: ["I'm sorry I got so upset.", 'I shouldn\'t have shouted — I\'m sorry.'],
      pattern: 'sorry_thanks', extra: ['angry', 'cry'],
      tip: '사과에는 무엇을 사과하는지(I\'m sorry I ~)를 붙입니다. 아이에게도 진짜 사과를 하면 관계가 회복돼요.',
      variant: { line: "I'm sorry I got so __.", options: ['upset', 'angry', 'loud'], note: '사과 내용 바꾸기' }
    },
    {
      id: 's5-06', stage: 5, scene: 'talk', emoji: '🤔', level: 'core',
      title: '하나만 고르는 협상',
      ko: '그럼 이렇게 하자. 하나만 고르자.',
      en: ['How about this — you pick one.', 'Here\'s the deal: you choose one.'],
      pattern: 'how_about', extra: ['choose', 'two'],
      tip: 'How about this —는 “이렇게 하자”며 협상할 때 쓰는 신호. 아이에게 선택권을 주면 고집이 줄어요.',
      variant: { line: 'How about this — you __.', options: ['pick one', 'choose first', 'hold it'], note: '제안 내용 바꾸기' }
    },
    {
      id: 's5-07', stage: 5, scene: 'talk', emoji: '⏳', level: 'warm',
      ko: '조금만 기다려 줄래? 금방 갈게.',
      title: '엄마 손이 바쁠 때',
      en: ['Can you wait a minute? I\'ll be right there.', 'Give me two seconds — I\'m coming.'],
      pattern: 'wait_hold', extra: ['later', 'soon'],
      tip: 'I\'ll be right there는 “금방 갈게”의 정확한 말. two seconds는 실제 2초가 아니라 “잠깐”이라는 뜻.',
      variant: { line: 'Can you wait a __?', options: ['minute', 'second', 'little while'], note: '기다릴 시간 바꾸기' }
    },
    {
      id: 's5-08', stage: 5, scene: 'talk', emoji: '🫧', level: 'core',
      title: '같이 숨 고르기',
      ko: '같이 크게 숨 쉬어 보자.',
      en: ["Let's take a big breath together.", 'Big breath in... and out. Good.'],
      pattern: 'let', extra: ['breathe', 'deep'],
      tip: 'take a breath가 “숨을 쉬다”의 자연스러운 말. breathe는 동사라 take와 같이 쓰지 않아요.',
      variant: { line: "Let's take a big __ together.", options: ['breath', 'step back', 'moment'], note: '진정 동작 바꾸기' }
    },
    {
      id: 's5-09', stage: 5, scene: 'talk', emoji: '💬', level: 'warm',
      title: '진정한 뒤 기분 묻기',
      ko: '지금 기분이 어때?',
      en: ['How are you feeling now?', 'Are you feeling a bit better?'],
      pattern: 'how_feel', extra: ['mood', 'now'],
      tip: 'How are you feeling?은 몸과 마음 둘 다에 쓸 수 있어요. a bit better를 붙이면 회복을 전제한 질문이 됩니다.',
      variant: { line: 'Are you feeling a bit __?', options: ['better', 'calmer', 'sleepy'], note: '상태 바꾸기' }
    },
    {
      id: 's5-10', stage: 5, scene: 'talk', emoji: '🌤️', level: 'warm',
      title: '이웃과 엘리베이터에서',
      ko: '오늘 날씨 정말 좋네요.',
      en: ['Lovely weather today, isn\'t it?', 'Beautiful day, isn\'t it?'],
      pattern: 'tag', extra: ['is', 'weather'],
      tip: '영국·호주 스몰토크의 90%는 날씨와 부가의문문. isn\'t it?을 붙이면 대화를 넘겨 줍니다.',
      variant: { line: 'Lovely __ today, isn\'t it?', options: ['weather', 'day', 'sunshine'], note: '날씨 표현 바꾸기' }
    },
    {
      id: 's5-11', stage: 5, scene: 'talk', emoji: '👶', level: 'apply',
      title: '아이들이 크는 속도',
      ko: '아이들이 금방 크네요.',
      en: ['They grow up so fast, don\'t they?', 'They\'re growing up so quickly, aren\'t they?'],
      pattern: 'tag', extra: ['big', 'children'],
      tip: 'They grow up so fast는 아이 키우는 사람끼리 만나면 반드시 나오는 말. don\'t they?로 공감을 청해요.',
      variant: { line: 'They grow up so __, don\'t they?', options: ['fast', 'quickly', 'quickly these days'], note: '부사 바꾸기' }
    },
    {
      id: 's5-12', stage: 5, scene: 'talk', emoji: '🛝', level: 'core',
      title: '근처 놀이터 찾기',
      ko: '혹시 근처에 놀이터 있어요?',
      en: ['Is there a playground around here?', 'Do you know a good playground nearby?'],
      pattern: 'where_is', extra: ['park', 'near'],
      tip: 'around here는 “이 근처”. Is there ~?로 시작하면 처음 보는 사람에게도 부담 없이 물을 수 있어요.',
      variant: { line: 'Is there a __ around here?', options: ['playground', 'park', 'cafe'], note: '찾는 장소 바꾸기' }
    },

    /* ══ Stage 6 · 멀티턴 롤플레이 ═════════════════════════ */
    {
      id: 's6-01', stage: 6, kind: 'roleplay', level: 'apply', scene: 'play', emoji: '🛝',
      title: '놀이터에서 첫 만남',
      ko: '놀이터에서 만난 다른 부모와 두 마디씩 나눠요.',
      turns: [
        {
          them: "Hi! Is she yours? She's so cute.",
          themKo: '안녕하세요! 이 아이 댁 아이예요? 너무 귀엽네요.',
          ko: '네, 둘째예요. 저희 지난달에 이사 왔어요.',
          en: ["Yeah, she's my youngest. We just moved here last month.", "Yes, she's our little one — we moved in last month."],
          pattern: 'intro', extra: ['first', 'old'],
          tip: 'youngest는 “막내”. just moved here last month처럼 시점을 붙이면 대화가 자연스럽게 이어져요.',
          variant: { line: 'We just moved here last __.', options: ['month', 'week', 'year'], note: '시점 바꾸기' }
        },
        {
          them: 'Oh nice! Where did you move from?',
          themKo: '오 좋네요! 어디서 오셨어요?',
          ko: '한국에서 왔어요. 애들이 아직 적응 중이에요.',
          en: ["We're from Korea. The kids are still settling in.", 'From Korea — the kids are still getting used to it.'],
          pattern: 'intro', extra: ['come', 'go'],
          tip: 'settle in은 “새 환경에 적응하다”. still settling in이라고 하면 상대가 친절하게 도와주게 됩니다.',
        }
      ]
    },
    {
      id: 's6-02', stage: 6, kind: 'roleplay', level: 'core', scene: 'play', emoji: '🏫',
      title: '하원길, 선생님과',
      ko: '선생님이 오늘 있었던 일을 전해요.',
      turns: [
        {
          them: 'Joon had a bit of a rough day today.',
          themKo: '준이가 오늘 조금 힘든 하루를 보냈어요.',
          ko: '무슨 일 있었어요?',
          en: ['Oh no — what happened?', 'Oh dear. What happened?'],
          pattern: 'how_feel', extra: ['why', 'when'],
          tip: 'a rough day는 “힘든 하루”. 놀라지 말고 what happened?로 상황을 먼저 물으면 좋아요.',
          variant: { line: 'Oh no — what __?', options: ['happened', 'did he do', 'did she say'], note: '질문 바꾸기' }
        },
        {
          them: 'He got upset when we changed activities.',
          themKo: '활동을 바꿀 때 속상해했어요.',
          ko: '알려 주셔서 감사해요. 집에서도 이야기해 볼게요.',
          en: ['Thanks for letting me know. I\'ll talk to him at home.', 'Thanks for telling me — we\'ll have a chat about it at home.'],
          pattern: 'sorry_thanks', extra: ['say', 'ask'],
          tip: 'Thanks for letting me know는 학교·기관에서 쓰는 가장 정중한 감사. have a chat은 “이야기해 보다”.',
        }
      ]
    },
    {
      id: 's6-03', stage: 6, kind: 'roleplay', level: 'core', scene: 'play', emoji: '🍽️',
      title: '식당 예약과 주문',
      ko: '가족 넷이 식당에 들어가요.',
      turns: [
        {
          them: 'Table for four? Any allergies I should know about?',
          themKo: '네 명이세요? 알레르기가 있으신가요?',
          ko: '네, 넷이요. 한 명이 땅콩 알레르기가 있어요.',
          en: ['Yes, four please. One of us is allergic to peanuts.', 'Four, please — and one of us is allergic to peanuts.'],
          pattern: 'has', extra: ['three', 'sick'],
          tip: 'One of us is allergic to ~가 “한 명이 알레르기가 있어요”의 자연스러운 말.',
          variant: { line: 'One of us is allergic to __.', options: ['peanuts', 'nuts', 'shellfish'], note: '알레르기 항목 바꾸기' }
        },
        {
          them: 'Got it. And what can I get you to drink?',
          themKo: '네. 음료는 뭘로 드릴까요?',
          ko: '물 네 잔이랑 아이 주스 하나 주세요.',
          en: ['Four waters and one juice for the kids, please.', 'Can we get four waters and a juice for the little one?'],
          pattern: 'order', extra: ['give', 'two'],
          tip: 'Four waters처럼 복수로 말하면 잔 수까지 한 번에 전달됩니다.',
        }
      ]
    },
    {
      id: 's6-04', stage: 6, kind: 'roleplay', level: 'core', scene: 'play', emoji: '🏥',
      title: '병원 접수 데스크',
      ko: '아이를 데리고 병원에 왔어요.',
      turns: [
        {
          them: 'What brings you in today?',
          themKo: '오늘 왜 오셨어요?',
          ko: '아이가 어젯밤부터 열이 나고 기침을 해요.',
          en: ["He's had a fever since last night and he's been coughing.", 'He started a fever last night and he has a bad cough.'],
          pattern: 'has', extra: ['cold', 'today'],
          tip: 'What brings you in?은 병원 접수의 첫 질문. since last night + been coughing으로 기간을 붙이면 정확합니다.',
          variant: { line: "He's had a fever since __.", options: ['last night', 'yesterday', 'this morning'], note: '시점 바꾸기' }
        },
        {
          them: 'Any other symptoms?',
          themKo: '다른 증상도 있나요?',
          ko: '밥을 잘 못 먹고 좀 처져 있어요.',
          en: ["He's not eating much and he's a bit sluggish.", "He hasn't got much of an appetite, and he's very tired."],
          pattern: 'has', extra: ['hungry', 'sleep'],
          tip: 'sluggish는 “처지고 늘어지는”. appetite(식욕)는 hasn\'t got much of an appetite로 씁니다.',
        }
      ]
    },
    {
      id: 's6-05', stage: 6, kind: 'roleplay', level: 'warm', scene: 'play', emoji: '🏡',
      title: '이웃의 첫 인사',
      ko: '이사 첫날, 이웃이 인사하러 왔어요.',
      turns: [
        {
          them: 'Hi there! You must be the new neighbours.',
          themKo: '안녕하세요! 새로 이사 오신 분들이죠?',
          ko: '네, 안녕하세요! 지난주에 이사 왔어요.',
          en: ['Hi, yes! We moved in last week.', 'Hello! That\'s us — we moved in last week.'],
          pattern: 'intro', extra: ['come', 'today'],
          tip: 'That\'s us는 “저희가 맞아요”라는 가벼운 맞장구. 첫 인사에 딱 좋아요.',
          variant: { line: 'We moved in last __.', options: ['week', 'month', 'Friday'], note: '시점 바꾸기' }
        },
        {
          them: 'Let me know if you need anything.',
          themKo: '필요한 거 있으면 알려 주세요.',
          ko: '고마워요. 혹시 근처에 좋은 놀이터 있어요?',
          en: ['Thanks so much. Is there a good playground nearby?', 'That\'s so kind — is there a nice playground around here?'],
          pattern: 'where_is', extra: ['park', 'near'],
          tip: '호의에는 Thanks so much로 답하고, 바로 질문을 이어 가면 대화가 자연스럽게 길어져요.',
        }
      ]
    },
    {
      id: 's6-06', stage: 6, kind: 'roleplay', level: 'apply', scene: 'play', emoji: '🧾',
      title: '마트 계산대',
      ko: '장을 보고 계산대에 섰어요.',
      turns: [
        {
          them: 'Do you need a bag for that?',
          themKo: '봉투 필요하세요?',
          ko: '네, 하나 주세요. 아이가 과자를 집어서요.',
          en: ['Yes, please. My little one grabbed some snacks.', 'Yes, one please — the little one got hold of the snacks.'],
          pattern: 'can_could', extra: ['take', 'eat'],
          tip: 'grab은 “얼떨결에 잡아채다”. 아이가 집었다는 뉘앙스를 가볍게 살려 줍니다.',
          variant: { line: 'My little one grabbed some __.', options: ['snacks', 'chocolates', 'toys'], note: '집은 물건 바꾸기' }
        },
        {
          them: "No worries. That'll be twenty dollars.",
          themKo: '괜찮아요. 20달러입니다.',
          ko: '카드로 할게요. 영수증도 주세요.',
          en: ["I'll pay by card. Could I get a receipt, please?", 'Card, thanks — and a receipt if that\'s okay.'],
          pattern: 'would_like', extra: ['cash', 'bill'],
          tip: 'No worries는 호주식 “괜찮아요”. 영수증은 receipt, 계산서는 bill이에요.',
        }
      ]
    }
  ];

  window.PEData = { STAGES: STAGES, PATTERNS: PATTERNS, QUESTS: QUESTS };
})();
