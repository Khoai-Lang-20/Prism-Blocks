/* Lưu cài đặt và điểm cao vào localStorage (có try/catch để không lỗi khi bị chặn) */
const Store = {
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
};
const Settings = (() => {
  const KEY = 'pb-settings';
  const s = { music:60, sfx:80, track:'chill', fx:true, lang:null };
  try{ Object.assign(s, JSON.parse(Store.get(KEY) || '{}')); }catch(e){}
  return { get:k=>s[k], set(k,v){ s[k]=v; Store.set(KEY, JSON.stringify(s)); window.dispatchEvent(new Event('pb:save')); } };
})();
