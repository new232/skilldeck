import { BASE } from "@/lib/site";

// 첫 방문: 저장한 언어 → 브라우저 언어 순으로 /ko/ 또는 /en/으로 보내요.
const script = `(function(){var l;try{l=localStorage.getItem("lang")}catch(e){}if(l!=="ko"&&l!=="en"){l=(navigator.language||"").toLowerCase().indexOf("ko")===0?"ko":"en"}location.replace(${JSON.stringify(BASE)}+"/"+l+"/"+location.search)})();`;

export default function RootPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <noscript>
        <p style={{ padding: 24 }}>
          <a href={`${BASE}/ko/`}>한국어</a> · <a href={`${BASE}/en/`}>English</a>
        </p>
      </noscript>
    </>
  );
}
