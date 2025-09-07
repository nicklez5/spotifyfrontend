export function getAudioDuration(fileOrUrl: File | string): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = document.createElement("audio")
    audio.preload = "metadata"

    audio.onloadedmetadata = () => {
      window.URL.revokeObjectURL(audio.src)
      const sec = Number.isFinite(audio.duration) ? Math.round(audio.duration) : 0;
      resolve(sec) // in seconds
    }

    audio.onerror = (e) => reject(e)

    if (typeof fileOrUrl === "string") {
      audio.src = fileOrUrl
    } else {
      audio.src = URL.createObjectURL(fileOrUrl)
    }
  })
}
export function formatDuration(sec?: number | null): string {
  if (!sec && sec !== 0) return '—';
  sec = Math.max(0, Math.floor(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}:${String(s).padStart(2,'0')}`;
}
