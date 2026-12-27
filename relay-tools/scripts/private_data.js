// 공개하면 안 되는 내용을 찾는다. 검사 기록도 공개되므로 찾은 값은 출력하지 않는다.
const B = "(?<![A-Za-z0-9+/_-])"; // base64 데이터 안의 우연한 일치를 피한다
const E = "(?![A-Za-z0-9+/=_-])";
const PATTERNS = [
  ["개인키", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["AI 서비스 키", new RegExp(`${B}sk-(?:proj-|ant-|or-)?[A-Za-z0-9_-]{20,}${E}`)],
  ["Google 키", new RegExp(`${B}AIza[A-Za-z0-9_-]{35}${E}`)],
  ["AWS 키", new RegExp(`${B}(?:AKIA|ASIA)[A-Z0-9]{16}${E}`)],
  ["GitHub 토큰", new RegExp(`${B}(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})${E}`)],
  ["Slack 토큰", new RegExp(`${B}xox[abprs]-[A-Za-z0-9-]{20,}${E}`)],
  ["결제 키", new RegExp(`${B}[rs]k_live_[A-Za-z0-9]{20,}${E}`)],
  ["로그인 토큰", new RegExp(`${B}eyJ[A-Za-z0-9_-]{15,}\\.eyJ[A-Za-z0-9_-]{15,}\\.[A-Za-z0-9_-]{20,}`)],
  ["비밀번호나 키로 보이는 값", /["']?(?:password|passwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token|비밀번호)["']?\s*[:=]\s*["'`][^"'`\s${}]{8,}["'`]/i],
  ["휴대폰 번호", /(?<![\d.-])01[016789][- ]\d{3,4}[- ]\d{4}(?![\d-])/],
  ["주민등록번호", /(?<![\d.-])\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])-[1-4]\d{6}(?![\d-])/],
  ["내 컴퓨터의 폴더 이름", /(?:\/Users\/|\/home\/|[A-Z]:\\+Users\\+)(?!user\b|me\b|name\b|runner\b)[A-Za-z0-9가-힣._-]+[\\/]/],
];

// JPEG, PNG, WebP에 든 EXIF의 GPS 항목
function hasLocation(bytes) {
  for (const marker of ["Exif\0\0", "eXIf", "EXIF"]) {
    let at = bytes.indexOf(marker, 0, "latin1");
    while (at >= 0) {
      const from = at + marker.length;
      const tiff = [from, from + 4, from + 10].find((start) =>
        ["II*\0", "MM\0*"].includes(bytes.toString("latin1", start, start + 4)));
      if (tiff !== undefined && tiff + 8 <= bytes.length) {
        const little = bytes[tiff] === 0x49;
        const u16 = (offset) => (offset + 2 > bytes.length ? 0 : little ? bytes.readUInt16LE(offset) : bytes.readUInt16BE(offset));
        const directory = tiff + (little ? bytes.readUInt32LE(tiff + 4) : bytes.readUInt32BE(tiff + 4));
        for (let index = 0; index < u16(directory); index += 1) {
          if (u16(directory + 2 + index * 12) === 0x8825) return true;
        }
      }
      at = bytes.indexOf(marker, from, "latin1");
    }
  }
  return false;
}

function findPrivateData(name, bytes) {
  if (/\.(?:jpe?g|png|webp)$/i.test(name)) return hasLocation(bytes) ? ["사진의 위치 정보"] : [];
  if (!/\.(?:html|js|css|json)$/i.test(name)) return [];
  const text = bytes.toString("utf8").replace(/;base64,[A-Za-z0-9+/=]+/g, ";base64,");
  return PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([label]) => label);
}

module.exports = { findPrivateData };
