
(() => {
  'use strict';

  const API='https://graphql.anilist.co', STORE='animecraft-favorites-v1';
  const PER_PAGE=12;

  const fields=`id isAdult title { romaji english native } coverImage { extraLarge large } averageScore popularity episodes format season seasonYear startDate { year month day } endDate { year month day } genres`;

  const text={
    pt:{navPopular:'Populares',navNew:'Lançamentos',navRecommended:'Recomendações',navFavorites:'Favoritos',heroEyebrow:'SEU PRÓXIMO UNIVERSO COMEÇA AQUI',heroTitle:'Encontre histórias<br>que <span>ficam com você.</span>',heroCopy:'Explore milhares de animes, descubra sua próxima paixão e encontre onde assistir oficialmente.',searchPlaceholder:'Busque por um anime...',searchLabel:'Buscar animes',searchButton:'Buscar',searchHint:'Experimente: Frieren, One Piece, Jujutsu Kaisen...',genresTitle:'Explore por gênero',genresSubtitle:'ENCONTRE SEU ESTILO',resultsKicker:'RESULTADOS',clear:'Limpar',popularKicker:'EM ALTA',popularTitle:'Populares agora',aniListSource:'Dados do AniList',newKicker:'ACABOU DE CHEGAR',newTitle:'Lançamentos recentes',seasonSource:'Temporada atual',forYouKicker:'FEITO PARA VOCÊ',recommendedTitle:'Recomendações',recommendationSource:'Sugestões da comunidade AniList',recommendationHint:'Sugestões de títulos relacionados no AniList. Abra um anime para atualizar esta seleção.',yourListKicker:'SUA COLEÇÃO',favoritesTitle:'Meus favoritos',savedLocally:'Salvos neste dispositivo',emptyFavorites:'Seus favoritos aparecem aqui. Toque no coração de um anime para salvá-lo.',back:'Voltar à descoberta',footerText:'Descubra. Explore. Assista legalmente.',legalNote:'Dados fornecidos pelo AniList. Links de streaming são de fontes oficiais; disponibilidade varia por região. AnimeCraft não hospeda conteúdo.',genreAction:'Ação',genreAdventure:'Aventura',genreRomance:'Romance',genreComedy:'Comédia',genreFantasy:'Fantasia',genreHorror:'Terror',genreDrama:'Drama',genreMystery:'Mistério',genreScifi:'Ficção científica',genreSlice:'Cotidiano',searchResults:'Resultados da busca',genreResults:'Animes de',noResults:'Nenhum anime encontrado. Tente outro título ou gênero.',apiError:'Não foi possível carregar dados do AniList. Verifique sua conexão e tente novamente.',noRecommendations:'Não há recomendações disponíveis para este título no AniList.',noSeason:'Nenhum lançamento encontrado para a temporada atual.',added:'Adicionado aos favoritos',removed:'Removido dos favoritos',score:'Nota',episodes:'Episódios',popularity:'Popularidade',season:'Temporada',about:'Sinopse',where:'Onde assistir',official:'Plataformas oficiais informadas pelo AniList',noStreaming:'O AniList não informa links oficiais de streaming para este anime. Disponibilidade varia por região; fontes não verificadas não são exibidas.',unknown:'Não informado',winter:'Inverno',spring:'Primavera',summer:'Verão',fall:'Outono',aired:'Lançamento',finished:'Término',addFavorite:'♡ Adicionar aos favoritos',removeFavorite:'♥ Nos favoritos',anime:'Anime',searchFail:'A busca falhou. Tente novamente.'},
    en:{navPopular:'Popular',navNew:'New releases',navRecommended:'Recommendations',navFavorites:'Favorites',heroEyebrow:'YOUR NEXT UNIVERSE STARTS HERE',heroTitle:'Find stories<br>that <span>stay with you.</span>',heroCopy:'Explore thousands of anime, discover your next favorite, and find where to watch officially.',searchPlaceholder:'Search for an anime...',searchLabel:'Search anime',searchButton:'Search',searchHint:'Try: Frieren, One Piece, Jujutsu Kaisen...',genresTitle:'Explore by genre',genresSubtitle:'FIND YOUR STYLE',resultsKicker:'RESULTS',clear:'Clear',popularKicker:'TRENDING',popularTitle:'Popular right now',aniListSource:'AniList data',newKicker:'JUST ARRIVED',newTitle:'Recent releases',seasonSource:'Current season',forYouKicker:'PICKED FOR YOU',recommendedTitle:'Recommendations',recommendationSource:'AniList community suggestions',recommendationHint:'Related-title suggestions from AniList. Open an anime to refresh this selection.',yourListKicker:'YOUR COLLECTION',favoritesTitle:'My favorites',savedLocally:'Saved on this device',emptyFavorites:'Your favorites will appear here. Tap an anime heart to save it.',back:'Back to discovery',footerText:'Discover. Explore. Watch legally.',legalNote:'Data provided by AniList. Streaming links come from official sources; availability varies by region. AnimeCraft does not host content.',genreAction:'Action',genreAdventure:'Adventure',genreRomance:'Romance',genreComedy:'Comedy',genreFantasy:'Fantasy',genreHorror:'Horror',genreDrama:'Drama',genreMystery:'Mystery',genreScifi:'Sci-fi',genreSlice:'Slice of life',searchResults:'Search results',genreResults:'Anime in',noResults:'No anime found. Try another title or genre.',apiError:'Could not load AniList data. Check your connection and try again.',noRecommendations:'No recommendations are available for this title on AniList.',noSeason:'No releases found for the current season.',added:'Added to favorites',removed:'Removed from favorites',score:'Score',episodes:'Episodes',popularity:'Popularity',season:'Season',about:'Synopsis',where:'Where to watch',official:'Official platforms listed by AniList',noStreaming:'AniList does not list official streaming links for this anime. Availability varies by region; unverified sources are not shown.',unknown:'Not listed',winter:'Winter',spring:'Spring',summer:'Summer',fall:'Fall',aired:'Aired',finished:'Finished',addFavorite:'♡ Add to favorites',removeFavorite:'♥ In favorites',anime:'Anime',searchFail:'Search failed. Please try again.'}
  };

  const genreData=[['Action','genreAction'],['Adventure','genreAdventure'],['Romance','genreRomance'],['Comedy','genreComedy'],['Fantasy','genreFantasy'],['Horror','genreHorror'],['Drama','genreDrama'],['Mystery','genreMystery'],['Sci-Fi','genreScifi'],['Slice of Life','genreSlice']];

  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));

  const state={
    lang:localStorage.getItem('animecraft-language')||'pt',
    favorites:loadSaved(),
    genre:'',
    media:[],
    anime:null,
    searchTimer:0,
    searchId:0,
    homeRequestId:0,
    homePage:1,
    searchPage:1,
    searchTerm:'',
    searchGenre:''
  };

  const tr=k=>text[state.lang][k]||text.pt[k]||k;

  function loadSaved(){
    try{
      const x=JSON.parse(localStorage.getItem(STORE)||'[]');
      return Array.isArray(x)?x.filter(v=>v&&v.id):[];
    }catch(_){return[]}
  }

  function esc(v){
    return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  }

  function title(m){
    return state.lang==='en'?(m.title?.english||m.title?.romaji||m.title?.native||tr('unknown')):(m.title?.romaji||m.title?.english||m.title?.native||tr('unknown'))
  }

  function poster(m){
    return m.coverImage?.extraLarge||m.coverImage?.large||''
  }

  function fav(id){
    return state.favorites.some(x=>Number(x.id)===Number(id))
  }

  async function request(query,variables={}){
    const r=await fetch(API,{
      method:'POST',
      headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({query,variables})
    });
    const j=await r.json();
    if(!r.ok||j.errors)throw Error(j.errors?.[0]?.message||`AniList ${r.status}`);
    return j.data
  }

  function seasonName(s){
    return({WINTER:tr('winter'),SPRING:tr('spring'),SUMMER:tr('summer'),FALL:tr('fall')})[s]||tr('unknown')
  }

  function seasonNow(){
    const m=new Date().getMonth()+1;
    return m<=3?'WINTER':m<=6?'SPRING':m<=9?'SUMMER':'FALL'
  }

  function store(items){
    for(const m of items||[]){
      const i=state.media.findIndex(x=>Number(x.id)===Number(m.id));
      if(i<0)state.media.push(m);
      else state.media[i]=m
    }
  }

  

  async function loadRecommendations(mediaId,gridId,page=1,requestId=null){
    const q=`query($id:Int,$page:Int,$perPage:Int){Media(id:$id,type:ANIME){recommendations(page:$page,perPage:$perPage,sort:RATING_DESC){nodes{mediaRecommendation{${fields}}} pageInfo{currentPage lastPage}}}}`;

    loading(gridId);

    try{
      const d=await request(q,{
        id:Number(mediaId),
        page,
        perPage:PER_PAGE
      });

      if(requestId!==null&&requestId!==state.homeRequestId)return;

      const items=(d.Media?.recommendations?.nodes||[])
        .map(n=>n.mediaRecommendation)
        .filter(m=>m&&!m.isAdult);

      store(items);
      renderGrid(gridId,items,tr('noRecommendations'))
    }catch(e){
      if(requestId!==null&&requestId!==state.homeRequestId)return;

      console.error(e);
      const el=document.getElementById(gridId);
      if(el)el.innerHTML=`<p class="empty-favorites">${esc(tr('apiError'))}</p>`
    }
  }


async function loadHome(page=1){
    page=Math.max(1,Number(page)||1);
    state.homePage=page;

    const requestId=++state.homeRequestId;

    const popularQ=`query($page:Int,$perPage:Int){Page(page:$page,perPage:$perPage){pageInfo{currentPage lastPage} media(type:ANIME,sort:TRENDING_DESC,isAdult:false){${fields}}}}`;

    const seasonQ=`query($page:Int,$perPage:Int,$season:MediaSeason,$year:Int){Page(page:$page,perPage:$perPage){pageInfo{currentPage lastPage} media(type:ANIME,sort:POPULARITY_DESC,season:$season,seasonYear:$year,isAdult:false){${fields}}}}`;

    ensurePagination('home-pagination','recommendation-grid','Páginas dos animes');

    renderGrid('favorites-grid',state.favorites);
    $('#empty-favorites').hidden=state.favorites.length>0;

    const [popular]=await Promise.all([
      collection('popular-grid',popularQ,{
        page,
        perPage:PER_PAGE
      },'',requestId),

      collection('new-grid',seasonQ,{
        page,
        perPage:PER_PAGE,
        season:seasonNow(),
        year:new Date().getFullYear()
      },tr('noSeason'),requestId)
    ]);

    if(requestId!==state.homeRequestId||!popular)return;

    if(popular.items.length){
      await loadRecommendations(
        popular.items[0].id,
        'recommendation-grid',
        page,
        requestId
      );
    }else{
      renderGrid('recommendation-grid',[],tr('noRecommendations'));
    }

    if(requestId!==state.homeRequestId)return;

    renderPagination('home-pagination',popular.pageInfo,'home');

    const section=document.getElementById('populares');

    if(section){
      requestAnimationFrame(()=>{
        if(requestId!==state.homeRequestId)return;

        section.scrollIntoView({
          behavior:'smooth',
          block:'start'
        });
      });
    }
}


  function date(d){
    if(!d||(!d.year&&!d.month&&!d.day))return tr('unknown');
    return[d.year,d.month,d.day].filter(Boolean).join('-')
  }

  function openShell(){
    $('body').classList.add('in-detail');
    $('#anime-detail').hidden=false;
    $('#detail-content').innerHTML='<div class="detail-hero"><div class="loading-card"></div><div class="loading-card"></div></div>';
    $('#anime-detail').scrollIntoView({behavior:'smooth',block:'start'})
  }

  function closeDetail(){
    $('body').classList.remove('in-detail');
    $('#anime-detail').hidden=true;
    state.anime=null
  }

  async function openAnime(id){
    openShell();

    const q=`query($id:Int){Media(id:$id,type:ANIME){${fields} description(asHtml:true) status externalLinks{site url type}}}`;

    try{
      const d=await request(q,{id:Number(id)});
      if(!d.Media)throw Error('Not found');

      state.anime=d.Media;
      store([d.Media]);
      renderDetail(d.Media);
      loadRecommendations(id,'detail-recommendations')
    }catch(e){
      console.error(e);
      $('#detail-content').innerHTML=`<p class="empty-favorites">${esc(tr('apiError'))}</p>`
    }
  }

  function renderFavoriteDetail(){
    const b=$('#detail-favorite');
    if(!b||!state.anime)return;
    b.textContent=fav(state.anime.id)?tr('removeFavorite'):tr('addFavorite');
    b.classList.toggle('is-favorite',fav(state.anime.id));
    b.setAttribute('aria-pressed',String(fav(state.anime.id)))
  }

  function renderDetail(m){
    const name=title(m);
    const description=new DOMParser().parseFromString(m.description||'','text/html').body.textContent.trim()||tr('unknown');
    const links=(m.externalLinks||[]).filter(x=>x?.url&&x.type==='STREAMING');
    const season=m.season?`${seasonName(m.season)}${m.seasonYear?' '+m.seasonYear:''}`:m.seasonYear||tr('unknown');
    const score=m.averageScore?`${(m.averageScore/10).toFixed(1)} / 10`:tr('unknown');

    const streaming=links.length
      ?`<div class="streaming-links">${links.map(x=>`<a class="stream-link" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span class="stream-icon" aria-hidden="true">↗</span>${esc(x.site||'Official platform')}</a>`).join('')}</div>`
      :`<p class="streaming-empty">${esc(tr('noStreaming'))}</p>`;

    $('#detail-content').innerHTML=`<div class="detail-hero"><div>${poster(m)?`<img class="detail-poster" src="${esc(poster(m))}" alt="${esc(name)} cover">`:'<div class="loading-card"></div>'}</div><div class="detail-copy"><p class="section-kicker">${esc(m.format||tr('anime'))}</p><h1 class="detail-title">${esc(name)}</h1>${m.title?.native&&m.title.native!==name?`<p class="detail-native">${esc(m.title.native)}</p>`:''}<div class="detail-tags">${(m.genres||[]).map(g=>`<span class="detail-tag">${esc(g)}</span>`).join('')}</div><div class="detail-stats"><div class="stat"><b>${esc(score)}</b><span>${esc(tr('score'))}</span></div><div class="stat"><b>${m.episodes||tr('unknown')}</b><span>${esc(tr('episodes'))}</span></div><div class="stat"><b>${esc(season)}</b><span>${esc(tr('season'))}</span></div><div class="stat"><b>${m.popularity?Number(m.popularity).toLocaleString(state.lang==='pt'?'pt-BR':'en-US'):tr('unknown')}</b><span>${esc(tr('popularity'))}</span></div></div><button class="detail-favorite" id="detail-favorite" type="button"></button></div></div><section class="detail-subsection"><h3>${esc(tr('about'))}</h3><p class="detail-description">${esc(description)}</p></section><section class="detail-subsection"><h3>${esc(tr('where'))}</h3><p class="section-footnote">${esc(tr('official'))}</p>${streaming}</section><section class="detail-subsection"><h3>${esc(tr('recommendedTitle'))}</h3><div class="detail-rec-grid" id="detail-recommendations"></div></section>`;

    renderFavoriteDetail()
  }

  function splitTranslationText(value,max=3500){
    const chunks=[];
    while(value.length>max){
      let end=value.lastIndexOf(' ',max);
      if(end<max/2)end=max;
      chunks.push(value.slice(0,end));
      value=value.slice(end).trimStart()
    }
    if(value)chunks.push(value);
    return chunks
  }

  async function translateDescription(value,target){
    const translated=[];

    for(const chunk of splitTranslationText(value)){
      const params=new URLSearchParams({
        client:'gtx',
        sl:'auto',
        tl:target,
        dt:'t',
        q:chunk
      });

      const response=await fetch(`https://translate.googleapis.com/translate_a/single?${params}`);

      if(!response.ok)throw Error(`Translation request failed: ${response.status}`);

      const data=await response.json();
      translated.push((data[0]||[]).map(part=>part[0]||'').join(''))
    }

    return translated.join(' ')
  }

  let descriptionTranslationId=0;
  const detailContent=$('#detail-content');

  if(detailContent)new MutationObserver(()=>{
    const description=$('.detail-description',detailContent);
    if(!description||description.dataset.translationState)return;

    const source=description.textContent.trim();

    if(!source||source===tr('unknown')){
      description.dataset.translationState='done';
      return
    }

    const requestId=++descriptionTranslationId;
    const mediaId=state.anime?.id;
    const target=state.lang==='pt'?'pt':'en';

    description.dataset.translationState='pending';
    description.textContent=target==='pt'?'Traduzindo descrição…':'Translating description…';

    translateDescription(source,target).then(translated=>{
      if(requestId!==descriptionTranslationId||!description.isConnected||state.anime?.id!==mediaId||state.lang!==(target==='pt'?'pt':'en'))return;
      description.dataset.translationState='done';
      description.textContent=translated||source
    }).catch(error=>{
      console.warn('Não foi possível traduzir a descrição do anime.',error);
      if(requestId!==descriptionTranslationId||!description.isConnected||state.anime?.id!==mediaId||state.lang!==(target==='pt'?'pt':'en'))return;
      description.dataset.translationState='done';
      description.textContent=source
    })
  }).observe(detailContent,{childList:true,subtree:true});

  function genreName(g){
    const x=genreData.find(v=>v[0]===g);
    return x?tr(x[1]):g
  }

  async function search(term,genre='',page=1){
    term=term.trim();

    if(!term&&!genre){
      $('#search-results-section').hidden=true;
      const pagination=$('#search-pagination');
      if(pagination)pagination.hidden=true;
      return
    }

    page=Math.max(1,Number(page)||1);

    state.searchTerm=term;
    state.searchGenre=genre;
    state.searchPage=page;

    ensurePagination('search-pagination','search-results','Páginas da busca');

    const seq=++state.searchId;

    $('#search-results-section').hidden=false;
    $('#search-results-title').textContent=genre?`${tr('genreResults')} ${genreName(genre)}`:`${tr('searchResults')}: “${term}”`;

    loading('search-results');

    const sort=term?'SEARCH_MATCH':'POPULARITY_DESC';

    const q=`query($page:Int,$perPage:Int,$search:String,$genre:[String]){Page(page:$page,perPage:$perPage){pageInfo{currentPage lastPage} media(type:ANIME,search:$search,genre_in:$genre,sort:${sort},isAdult:false){${fields}}}}`;

    try{
      const d=await request(q,{
        page,
        perPage:18,
        search:term||null,
        genre:genre?[genre]:null
      });

      if(seq!==state.searchId)return;

      const items=d.Page.media||[];
      store(items);
      renderGrid('search-results',items,tr('noResults'));

      renderPagination('search-pagination',d.Page.pageInfo,'search');

      $('#search-results-section').scrollIntoView({
        behavior:'smooth',
        block:'start'
      })
    }catch(e){
      if(seq!==state.searchId)return;

      console.error(e);
      $('#search-results').innerHTML=`<p class="empty-favorites">${esc(tr('searchFail'))}</p>`
    }
  }

  document.addEventListener('click',e=>{
    const paginationButton=e.target.closest('[data-pagination-page]');

    if(paginationButton&&!paginationButton.disabled){
      const page=Number(paginationButton.dataset.paginationPage);
      const type=paginationButton.dataset.paginationType;

      if(type==='home'){
        loadHome(page)
      }else if(type==='search'){
        search(state.searchTerm,state.searchGenre,page)
      }

      return
    }

    const favButton=e.target.closest('[data-fav]');

    if(favButton){
      e.preventDefault();
      e.stopPropagation();
      toggleFav(favButton.dataset.fav);
      return
    }

    const g=e.target.closest('[data-genre]');

    if(g){
      state.genre=state.genre===g.dataset.genre?'':g.dataset.genre;
      renderGenres();
      search('',state.genre);
      return
    }

    const c=e.target.closest('[data-anime]');

    if(c){
      openAnime(c.dataset.anime);
      return
    }

    if(e.target.closest('.main-nav a'))closeDetail()
  });

  document.addEventListener('keydown',e=>{
    if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-anime]')){
      e.preventDefault();
      openAnime(e.target.dataset.anime)
    }
  });

  $('#search-form').addEventListener('submit',e=>{
    e.preventDefault();
    state.genre='';
    renderGenres();
    search($('#search-input').value)
  });

  $('#search-input').addEventListener('input',()=>{
    clearTimeout(state.searchTimer);

    const v=$('#search-input').value.trim();

    if(v.length<2){
      if(!v){
        $('#search-results-section').hidden=true;
        const pagination=$('#search-pagination');
        if(pagination)pagination.hidden=true
      }
      return
    }

    state.genre='';
    renderGenres();
    state.searchTimer=setTimeout(()=>{
      closeDetail();
      search(v)
    },450)
  });

function card(m){
    const id=Number(m.id),name=title(m),score=m.averageScore?(m.averageScore/10).toFixed(1):'',when=m.season?`${seasonName(m.season)}${m.seasonYear?' '+m.seasonYear:''}`:m.format||tr('anime');

    return `<article class="anime-card" data-anime="${id}" role="button" tabindex="0" aria-label="${esc(name)}"><div class="poster-wrap">${poster(m)?`<img class="poster" src="${esc(poster(m))}" alt="${esc(name)} cover" loading="lazy">`:'<div class="poster"></div>'}${score?`<span class="score-badge">${score}</span>`:''}<button class="favorite-button ${fav(id)?'is-favorite':''}" type="button" data-fav="${id}" aria-label="${fav(id)?tr('removeFavorite'):tr('addFavorite')}" aria-pressed="${fav(id)}">${fav(id)?'♥':'♡'}</button></div><div class="card-meta"><span>${esc(when)}</span>${m.episodes?`<span>${m.episodes} ep</span>`:''}</div><h3 class="card-title" title="${esc(name)}">${esc(name)}</h3></article>`
  }


function renderGrid(id,items,empty=''){
    const el=document.getElementById(id);
    if(!el)return;

    el.innerHTML=items?.length?items.map(card).join(''):'';

    if(!items?.length&&empty){
      const p=document.createElement('p');
      p.className='empty-favorites';
      p.textContent=empty;
      el.append(p)
    }

    $$('.anime-card',el).forEach(c=>{
      c._media=items.find(m=>Number(m.id)===Number(c.dataset.anime))
    })
}

  function loading(id){
    const el=document.getElementById(id);
    if(el)el.innerHTML=Array.from({length:6},()=>'<div class="loading-card" aria-hidden="true"></div>').join('')
  }

  function toast(s){
    const el=$('#toast');
    el.textContent=s;
    el.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer=setTimeout(()=>el.classList.remove('show'),1900)
  }

  function refreshFav(id){
    $$(`[data-fav="${id}"]`).forEach(b=>{
      b.classList.toggle('is-favorite',fav(id));
      b.textContent=fav(id)?'♥':'♡';
      b.setAttribute('aria-pressed',String(fav(id)));
      b.setAttribute('aria-label',fav(id)?tr('removeFavorite'):tr('addFavorite'))
    });
    if(state.anime?.id===Number(id))renderFavoriteDetail()
  }

  function toggleFav(id){
    id=Number(id);
    const ix=state.favorites.findIndex(m=>Number(m.id)===id);
    if(ix>=0){
      state.favorites.splice(ix,1);
      toast(tr('removed'))
    }else{
      const m=state.anime?.id===id?state.anime:state.media.find(x=>Number(x.id)===id);
      if(!m)return;
      state.favorites.unshift(m);
      toast(tr('added'))
    }
    try{localStorage.setItem(STORE,JSON.stringify(state.favorites))}catch(_){}
    renderGrid('favorites-grid',state.favorites);
    $('#empty-favorites').hidden=state.favorites.length>0;
    refreshFav(id)
  }

  function applyLanguage(){
    document.documentElement.lang=state.lang==='pt'?'pt-BR':'en';
    $$('[data-i18n]').forEach(el=>{
      const v=tr(el.dataset.i18n);
      if(el.id==='hero-title')el.innerHTML=v;
      else el.textContent=v
    });
    $('#search-input').placeholder=tr('searchPlaceholder');
    $('#search-input').setAttribute('aria-label',tr('searchLabel'));
    $('#language-toggle').textContent=state.lang==='pt'?'EN':'PT';
    renderGenres();
    renderGrid('favorites-grid',state.favorites);
    $('#empty-favorites').hidden=state.favorites.length>0;
    if(state.anime)renderDetail(state.anime)
  }

  function renderGenres(){
    $('#genre-list').innerHTML=genreData.map(([g,k])=>`<button class="genre-chip ${state.genre===g?'active':''}" type="button" data-genre="${esc(g)}">${esc(tr(k))}</button>`).join('')
  }

  // Cria os espaços dos botões sem alterar o HTML original.
  function ensurePagination(id,afterId,label){
    let el=document.getElementById(id);
    if(el)return el;

    const target=document.getElementById(afterId);
    if(!target)return null;

    el=document.createElement('div');
    el.className='pagination';
    el.id=id;
    el.setAttribute('aria-label',label);
    target.insertAdjacentElement('afterend',el);
    return el
  }

  // Monta os números das páginas.
  function renderPagination(id,pageInfo,type){
    const el=document.getElementById(id);
    if(!el)return;

    const current=Number(pageInfo?.currentPage||1);
    const last=Number(pageInfo?.lastPage||1);

    if(last<=1){
      el.innerHTML='';
      el.hidden=true;
      return
    }

    el.hidden=false;

    const pages=[];
    const addPage=n=>{
      if(n>=1&&n<=last&&!pages.includes(n))pages.push(n)
    };

    addPage(1);
    addPage(current-1);
    addPage(current);
    addPage(current+1);
    addPage(last);
    pages.sort((a,b)=>a-b);

    let html='';

    html+=`<button type="button" data-pagination-page="${current-1}" data-pagination-type="${type}" ${current<=1?'disabled':''} aria-label="Página anterior">‹</button>`;

    let previous=0;

    for(const page of pages){
      if(previous&&page-previous>1){
        html+='<span class="page-dots">...</span>'
      }

      html+=`<button type="button" class="${page===current?'active':''}" data-pagination-page="${page}" data-pagination-type="${type}" ${page===current?'aria-current="page"':''}>${page}</button>`;
      previous=page
    }

    html+=`<button type="button" data-pagination-page="${current+1}" data-pagination-type="${type}" ${current>=last?'disabled':''} aria-label="Próxima página">›</button>`;

    el.innerHTML=html
  }

  async function collection(id,query,vars,empty='',requestId=null){
    loading(id);

    try{
      const data=await request(query,vars);

      if(requestId!==null&&requestId!==state.homeRequestId)return null;

      const items=data.Page.media||[];
      store(items);
      renderGrid(id,items,empty);

      return{
        items,
        pageInfo:data.Page.pageInfo
      }
    }catch(e){
      if(requestId!==null&&requestId!==state.homeRequestId)return null;

      console.error(e);
      document.getElementById(id).innerHTML=`<p class="empty-favorites">${esc(tr('apiError'))}</p>`;

      return{
        items:[],
        pageInfo:{currentPage:1,lastPage:1}
      }
    }
  }

  $('#clear-search').addEventListener('click',()=>{
    $('#search-input').value='';
    state.genre='';
    renderGenres();
    $('#search-results-section').hidden=true;
    const pagination=$('#search-pagination');
    if(pagination)pagination.hidden=true;
    $('#search-input').focus()
  });

  $('#language-toggle').addEventListener('click',()=>{
    state.lang=state.lang==='pt'?'en':'pt';
    localStorage.setItem('animecraft-language',state.lang);
    applyLanguage();
    if(state.genre)search('',state.genre)
  });

  $('#back-button').addEventListener('click',closeDetail);

  applyLanguage();
  loadHome();
})();
