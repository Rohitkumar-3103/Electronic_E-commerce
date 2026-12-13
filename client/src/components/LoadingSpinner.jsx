export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="loading-wrap">
      <video
        src="/images/Loading4.webm"
        autoPlay
        loop
        muted
        playsInline
        className="loading-video"
      />
      {label && <p>{label}</p>}
    </div>
  );
}
