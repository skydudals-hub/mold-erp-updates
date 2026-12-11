/**
 * 미니경리 홈페이지 경량 방문자 집계 스크립트 (쿠키 없음 · 비동기 무차단)
 * - site-config.js의 scriptUrl이 설정되어 있을 때만 안전하게 1회 방문 기록을 전송합니다.
 * - 동일 브라우저 세션에서 같은 페이지 새로고침(F5) 연타는 중복 집계하지 않습니다.
 */
(function () {
  try {
    var cfg = window.MINI_SITE_CONFIG || {};
    var url = String(cfg.scriptUrl || '').trim();
    if (!url || !/^https:\/\/script\.google\.com\//i.test(url)) return;

    var rawPath = (window.location.pathname || '/').split('/').pop() || 'index.html';
    var pageKey = rawPath.replace(/\.html$/i, '') || 'index';
    if (pageKey === 'stats') return; // 관리자 통계 페이지는 방문 집계 제외

    var today = new Date();
    var dayKey = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    var dedupKey = 'mg_hit_' + dayKey + '_' + pageKey;
    if (window.sessionStorage && window.sessionStorage.getItem(dedupKey)) return;
    if (window.sessionStorage) window.sessionStorage.setItem(dedupKey, '1');

    var ref = '';
    try {
      if (document.referrer) {
        var rUrl = new URL(document.referrer);
        if (rUrl.hostname && rUrl.hostname !== window.location.hostname) {
          ref = rUrl.hostname;
        }
      }
    } catch (_) {}

    var payload = JSON.stringify({
      action: 'hit',
      page: pageKey,
      referrer: ref || 'direct'
    });

    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: payload,
      keepalive: true
    }).catch(function () {});
  } catch (_) {}
})();
