// Data center business development: the second axis of the profile, next to plant EPC.
// Rendered at build time by the vite plugin (<!--@dc--> in index.html), same as the other content blocks.
// Disclosure limit (decided 2026-12-21): only what the company has already made public in press releases and at the trade show.
// No client names, project names, amounts or contract terms. Vendor and event names are real.
// Photos live in public/dc; other people's faces and name badges are blurred in the files themselves.
import { t } from './content.js';

const KPIS = [
  { v: '2', u: ['', '건'], k: ['Korean distributor agreements with global vendors', '글로벌 벤더 국내 총판 계약'] },
  { v: '50', u: ['MW-class', 'MW급'], k: ['Data center tender in the Seoul area', '수도권 데이터센터 입찰 대응'] },
  { v: '3', u: ['days', '일'], k: ['Booth at Data Center Korea 2026', '2026 데이터센터코리아 부스 운영'] },
  { v: '3', u: ['', '개'], k: ['Marketing channels run', '마케팅 채널 운영'] },
];

const DEALS = [
  {
    tag: ['Korean distributor agreement · 2026', '국내 총판 계약 · 2026'],
    name: 'Supermicro',
    sub: ['AI servers and GPU platforms', 'AI 서버, GPU 플랫폼'],
    points: [
      ['Led AIKOREA\'s appointment as a Supermicro distributor in Korea, from the vendor\'s on-site audit to the agreement.', 'Supermicro 국내 총판(Distributor) 계약 체결 주도: 벤더 실사 대응부터 계약까지'],
      ['Set up a one-stop offer that pairs NVIDIA- and AMD-based liquid- and air-cooled AI servers with cooling infrastructure design and construction.', 'NVIDIA, AMD 기반 수랭, 공랭 AI 서버를 냉각 인프라 설계, 시공과 묶은 원스톱 제안 체계 수립'],
      ['Produced the Korean server catalog; handle specification review and quotations for GPU servers and rack-scale systems.', '국문 서버 카탈로그 제작, GPU 서버와 랙 단위 문의의 사양 검토와 견적 대응'],
    ],
  },
  {
    tag: ['Korean distributor agreement · Dec 2025', '국내 총판 계약 · 2025.12'],
    name: 'Envicool',
    sub: ['Data center cooling solutions', '데이터센터 냉각 솔루션'],
    points: [
      ['Led the Korean distributor agreement for Envicool data center cooling solutions.', 'Envicool 데이터센터 냉각 솔루션 국내 총판 계약 체결 주도'],
      ['Technical sales and proposals across the liquid- and air-cooling range: cold plates, CDU, manifold, QD, CRAH and in-row.', '콜드플레이트, CDU, Manifold, QD부터 CRAH, In-row까지 액체, 공기 냉각 제품군 기술영업과 제안 총괄'],
      ['50 MW-class data center tender in the Seoul area: RFP analysis, technical and price proposal, tender queries, technical presentation.', '수도권 50MW급 데이터센터 입찰 대응: RFP 분석, 기술 및 가격 제안, Tender Query, 기술 PT'],
      ['Led on-site audits and vendor meetings in Shenzhen; added multi-vendor sourcing alongside the distributor line.', '중국 심천 현지 실사와 벤더 협의 주도, 총판 제품에 멀티벤더 소싱을 더한 공급 체계 구축'],
    ],
  },
];

// Edge data center design case. The 3D model is the Revit model itself with all names removed (see edge.js).
// Figures below come from that model (pipe length, sizes, counts) and from the bill of quantities (STS 304 SCH10).
// No client, building name, address or amount.
const EDGE = {
  tag: ['Infrastructure design and consulting · 2026', '인프라 설계, 컨설팅 · 2026'],
  name: ['Edge data center, Gangnam, Seoul', '강남 Edge 데이터센터'],
  sub: ['Cooling pipework and duct infrastructure for converting an existing building into an edge data center', '기존 빌딩을 Edge 데이터센터로 전환하는 계획의 냉각 배관, 덕트 인프라'],
  points: [
    ['Designed the chilled-water pipework, supply and exhaust ducts and the cooling equipment layout myself, as a Revit 3D model.', '냉수 배관, 급배기 덕트, 냉각 장비 배치를 Revit 3D 모델로 직접 설계'],
    ['Routed chilled-water supply and return and the drain lines in STS 304 Sch. 10, from 150A mains down to 20A branches.', '냉수 공급, 환수와 드레인 배관을 STS 304 SCH10 기준으로 구성: 주배관 150A부터 분기 20A까지'],
    ['Consulted on construction scope with a combined estimate covering pipework, ducts and fire protection.', '배관, 덕트, 소방 공종 견적을 취합해 시공 범위와 통합 견적을 컨설팅'],
  ],
  stats: [
    { v: '587', u: ['m', 'm'], k: ['Pipe run in the model', '모델 내 배관 연장'] },
    { v: '20–150', u: ['A', 'A'], k: ['Pipe sizes', '배관 관경'] },
    { v: '760', u: ['', '개'], k: ['Pipes and fittings', '배관, 피팅 부재'] },
    { v: '6', u: ['', '개'], k: ['Connected lines', '연결 라인'] },
  ],
};

const EVENTS = [
  {
    kind: ['Trade show', '전시회'],
    name: ['Data Center Korea 2026', '2026 데이터센터코리아'],
    meta: ['Nov 4 – 6, 2026 · aT Center, Seoul', '2026.11.04 – 06 · 서울 양재 aT센터'],
    points: [
      ['Planned and ran the booth: concept, exhibits, catalogs, promo video and on-site consultations.', '부스 기획과 운영 총괄: 컨셉, 전시물, 카탈로그, 홍보 영상, 현장 상담'],
      ['Showed a one-stop solution: Supermicro AI servers, Envicool liquid cooling and AIKOREA infrastructure construction.', 'Supermicro AI 서버, Envicool 액체냉각, 에이아이코리아 인프라 시공을 하나로 묶은 원스톱 솔루션 전시'],
      ['First public showing of the in-rack CDU concept under in-house development.', '자체 개발 중인 In-Rack CDU 개발 콘셉트 첫 공개'],
      ['Followed up booth visitors with company material and sales calls.', '부스 방문 고객에게 회사소개 자료를 보내고 후속 영업으로 연결'],
    ],
    photos: [
      ['d07','Walking a visitor through the CDU on display', '부스에서 CDU 전시품을 설명하는 모습'],
      ['d08', 'Technical consultation with visitors', '방문 고객 기술 상담'],    ],
  },
  {
    kind: ['Public talk', '대외 발표'],
    name: ['Smart Safety Tech Day 2026', '2026 스마트안전테크데이'],
    meta: ['Oct 15, 2026 · KINTEX Hall 1, Stage A · Korea Smart Construction Safety Association', '2026.10.15 · 킨텍스 제1전시장 Stage A · 한국스마트건설안전협회'],
    points: [
      ['Presented AIKOREA\'s EPC and safe-construction capability under the title "Frontier of high-tech construction".', '"하이테크 건설의 프론티어"를 주제로 에이아이코리아의 EPC, 안전 시공 역량 발표'],
      ['Covered CESS and piping EPC on global battery plants, and construction with 3D BIM and prefabrication.', '글로벌 배터리 플랜트의 CESS, 배관 EPC 경험과 3D BIM, Prefab 시공 방식 소개'],
      ['Set out how AIKOREA will widen its base for Korea\'s major national construction projects and strengthen its position in AI data center infrastructure.', '국내 3대 메가프로젝트 참여 기반 확대와 AI 데이터센터 인프라 분야 경쟁력 강화 방향 제시'],
    ],
    // published coverage of the talk (checked 2026-12-21); the article quotes "a company official", so no quote is reproduced here
    press: { url: 'https://core.asiae.co.kr/article/2026101514093760576', src: ['Press coverage · Asia Economy, Oct 15, 2026', '보도 · 아시아경제 2026.10.15'], title: ['AIKOREA widens its cooperation network at Smart Safety Tech Day (in Korean)', '에이아이코리아, 스마트안전테크데이서 협력 네트워크 확대'] },
    photos: [
      ['d03', 'Presenting the smart construction management platform, Stage A', '스마트 시공관리 플랫폼 발표, 킨텍스 Stage A'],
      ['d04', 'The 5th Smart Safety Tech Day, 2026', '제5회 2026 스마트안전테크데이'],
    ],
  },
];

const CHANNELS = [
  ['YouTube', '@AIKOREA_Official', 'https://www.youtube.com/@AIKOREA_Official'],
  ['LinkedIn', 'AI KOREA', 'https://www.linkedin.com/company/ai-korea/'],
  ['Naver Blog', 'aikorea_official', 'https://blog.naver.com/aikorea_official'],
];
const MKT = [
  ['Produced the trade-show promo video, the cooling solution catalog and the server catalog.', '전시회 홍보 영상, 냉각 솔루션 카탈로그, 서버 카탈로그 제작'],
  ['Tied press releases and promotional material to the trade show and the talk.', '전시회, 대외 발표에 맞춘 보도자료와 홍보물 연계'],
];

const pts = (list) => `<ul class="dcs-pts">${list.map((x) => t(x[0], x[1], 'li')).join('')}</ul>`;
const photo = ([f, en, ko, shape]) => `
            <figure class="dcs-ph${shape ? ' ' + shape : ''}"><button type="button" class="ph-btn" data-full="dc/${f}.jpg" aria-label="${en}" data-aria-en="${en}" data-aria-ko="${ko}"><img src="dc/${f}_s.jpg" alt="${en}" data-aria-en="${en}" data-aria-ko="${ko}" loading="lazy" decoding="async"></button>${t(en, ko, 'figcaption')}</figure>`;

function renderEdge() {
  const e = EDGE;
  const stats = e.stats.map((k) => `<div class="edge-stat"><b>${k.v}<small>${t(k.u[0], k.u[1])}</small></b>${t(k.k[0], k.k[1], 'span')}</div>`).join('');
  const zoom = [['in', '+', 'Zoom in', '확대'], ['out', '−', 'Zoom out', '축소'], ['home', '⟲', 'Reset view', '처음 보기로']]
    .map(([k, ch, en, ko]) => `<button type="button" data-zoom="${k}" aria-label="${en}" data-aria-en="${en}" data-aria-ko="${ko}" title="${en}" data-title-en="${en}" data-title-ko="${ko}">${ch}</button>`).join('');
  return `
    <article class="dcs-card dcs-edge" id="edge" data-reveal>
      <div class="edge-top">
        <div class="edge-txt">
          ${t(e.tag[0], e.tag[1], 'p', 'dcs-tag')}
          <h3>${t(e.name[0], e.name[1])}</h3>
          ${t(e.sub[0], e.sub[1], 'p', 'dcs-sub')}
          ${pts(e.points)}
        </div>
        <div class="edge-stats">${stats}</div>
      </div>
      <div class="edge-view">
        <div class="edge-stage">
          <canvas id="edge-gl" role="img" aria-label="3D model of the edge data center cooling pipework and ducts" data-aria-en="3D model of the edge data center cooling pipework and ducts" data-aria-ko="Edge 데이터센터 냉각 배관, 덕트 3D 모델"></canvas>
          <div class="edge-info" id="edge-info" aria-live="polite"></div>
          <div class="edge-tip" id="edge-tip" hidden></div>
          <div class="edge-zoom">${zoom}</div>
          ${t('Drag to rotate · Ctrl + wheel or the buttons to zoom · click a pipe', '드래그: 회전 · Ctrl+휠 또는 버튼: 확대 · 배관 클릭: 정보', 'p', 'edge-hint fine')}
          ${t('Swipe sideways to rotate · pinch or the buttons to zoom · tap a pipe', '좌우로 밀기: 회전 · 두 손가락 또는 버튼: 확대 · 배관 터치: 정보', 'p', 'edge-hint coarse')}
          ${t('Loading the model…', '모델을 불러오는 중…', 'p', 'edge-load')}
          ${t('This browser cannot show the 3D model.', '이 브라우저에서는 3D 모델을 표시할 수 없습니다.', 'p', 'edge-nogl')}
          ${t('The model could not be loaded. Please reload the page.', '모델을 불러오지 못했습니다. 페이지를 새로 고쳐 주십시오.', 'p', 'edge-fail')}
        </div>
        <div class="edge-side">
          <div class="edge-row">${t('Pipe lines', '배관 라인', 'p', 'edge-lbl')}<button type="button" class="edge-clear" id="edge-clear" hidden data-en="Show all" data-ko="전체 보기">전체 보기</button></div>
          <div class="edge-lines" id="edge-lines"></div>
          ${t('Pipe colour', '배관 색상', 'p', 'edge-lbl')}
          <div class="lab-chips" id="edge-mode"></div>
          <div class="edge-legend" id="edge-legend" hidden></div>
          ${t('Show', '표시 항목', 'p', 'edge-lbl')}
          <div class="lab-chips" id="edge-cats"></div>
        </div>
      </div>
      ${t('The model is my own Revit design, converted for the web with the client and building names removed. Lines, sizes and lengths are computed from the model geometry.', '직접 설계한 Revit 모델을 고객사와 건물명을 지우고 웹용으로 변환했습니다. 라인 구분, 관경, 길이는 모델 형상에서 계산한 값입니다.', 'p', 'lab-note')}
    </article>`;
}

export function renderDc() {
  const kpis = KPIS.map((k) => `<div class="mt-kpi" data-reveal><b>${k.v}<small>${t(k.u[0], k.u[1])}</small></b>${t(k.k[0], k.k[1], 'span')}</div>`).join('');
  const deals = DEALS.map((d) => `
        <article class="dcs-card" data-reveal>
          ${t(d.tag[0], d.tag[1], 'p', 'dcs-tag')}
          <h3>${d.name}</h3>
          ${t(d.sub[0], d.sub[1], 'p', 'dcs-sub')}
          ${pts(d.points)}
        </article>`).join('');
  const events = EVENTS.map((e) => `
        <article class="dcs-ev" data-reveal>
          <div class="dcs-ev-txt">
            ${t(e.kind[0], e.kind[1], 'p', 'dcs-tag')}
            <h3>${t(e.name[0], e.name[1])}</h3>
            ${t(e.meta[0], e.meta[1], 'p', 'dcs-sub')}
            ${pts(e.points)}
            ${e.press ? `<a class="dcs-press" href="${e.press.url}" target="_blank" rel="noopener">${t(e.press.src[0], e.press.src[1], 'span')}${t(e.press.title[0], e.press.title[1], 'b')}<i aria-hidden="true">↗</i></a>` : ''}
          </div>
          <div class="dcs-phs">${e.photos.map(photo).join('')}
          </div>
        </article>`).join('');
  const channels = CHANNELS.map(([n, id, url]) => `<li><a href="${url}" target="_blank" rel="noopener"><b>${n}</b><span>${id}</span><i aria-hidden="true">↗</i></a></li>`).join('');
  return `
    ${t('AIKOREA · Data center technical sales lead', '에이아이코리아 · 데이터센터 기술영업 팀장', 'p', 'dcs-k')}
    <h2 id="dc-h" class="mega"><span data-en="Data center business development:" data-ko="데이터센터 사업개발">데이터센터 사업개발</span><span class="hl" data-en="from distributor deals to the show floor." data-ko="총판 계약부터 전시회까지">총판 계약부터 전시회까지</span></h2>
    ${t('Building on piping and fluid-control experience from battery plant EPC, I lead AIKOREA\'s data center business from the sales front. The distributor agreements with global vendors, the edge data center infrastructure design, the trade show, the public talk and the marketing channels below were all led first-hand.', '배터리 플랜트 EPC에서 쌓은 배관, 유체 제어 경험을 바탕으로 에이아이코리아의 데이터센터 사업을 영업 일선에서 이끌고 있습니다. 아래의 글로벌 벤더 총판 계약, Edge 데이터센터 인프라 설계, 전시회, 대외 발표, 마케팅 채널을 직접 주도했습니다.', 'p', 'dcs-lead')}
    <div class="mt-kpis dcs-kpis">${kpis}</div>
    <div class="dcs-deals">${deals}
    </div>
    ${renderEdge()}
    <div class="dcs-evs">${events}
    </div>
    <article class="dcs-card dcs-mkt" data-reveal>
      <div>
        ${t('Marketing', '마케팅', 'p', 'dcs-tag')}
        <h3>${t('Marketing channels', '마케팅 채널 운영')}</h3>
        ${t('I lead AIKOREA\'s YouTube, LinkedIn and Naver Blog channels and their content direction, widening the public reach of the data center business.', '에이아이코리아의 YouTube, LinkedIn, 네이버 블로그 운영과 콘텐츠 방향을 주도하며 데이터센터 사업의 대외 접점을 넓히고 있습니다.', 'p', 'dcs-sub')}
        ${pts(MKT)}
      </div>
      <ul class="dcs-ch">${channels}</ul>
    </article>
    ${t('The distributor agreements, trade show and talk are limited to what the company has made public through press releases and the trade show. Clients, project names and amounts are left out, and other people\'s faces in the photos are blurred.', '총판 계약, 전시회, 발표는 회사가 보도자료와 전시회로 공개한 범위 안에서 정리했습니다. 고객사, 프로젝트명, 금액은 기재하지 않았고 사진 속 다른 분들의 얼굴은 흐리게 처리했습니다.', 'p', 'lab-note')}`;
}
