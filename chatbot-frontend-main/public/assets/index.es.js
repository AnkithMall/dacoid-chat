const y = ({
  account_id: i,
  asst_id: r,
  params: d = {},
  width: s,
  height: n,
  envUrl: c
}) => {
  if (i && r) {
    let t;
    if (c) {
      t = `${c}/embed/${i}/${r}`;
    } else {
      const currentDomain = window.location.origin;
      t = `${currentDomain}/embed/${i}/${r}`;
    }
    
    const p = (o) => Object.keys(o).map((m) => `${encodeURIComponent(m)}=${encodeURIComponent(o[m])}`).join("&");
    let l;
    if (Object.keys(d).length > 0)
      l = `${t}?${p(d)}`;
    else {
      const o = window.location.search;
      l = o ? `${t}${o}` : t;
    }
    console.log("Loading iframe from:", l);
    const e = document.createElement("iframe");
    e.src = l, e.style.zIndex = "1000000000", e.style.border = "0", e.style.overflowY = "auto", window.matchMedia("(min-width: 1024px)").matches, e.style.position = "fixed", e.style.bottom = "10px", e.style.right = "10px", e.style.width = s ? `${s}` : "360px", e.style.height = n ? `${n}` : "700px";
    const a = () => {
      window.innerWidth < 1024 ? (e.style.top = "0", e.style.left = "0", e.style.width = "100%", e.style.height = "100%") : (e.style.width = s ? `${s}` : "360px", e.style.height = n ? `${n}` : "700px");
    };
    a(), window.addEventListener("resize", a), document.body.appendChild(e);
  } else
    return console.error("Account and Assistant id's are required."), null;
};
window.dacoidSDK = {
  init: y
};
