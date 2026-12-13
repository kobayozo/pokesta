export function ClockFace({ hour = null, minute = 0 }: { hour?: number | null; minute?: number }) {
  const hourAngle = hour == null ? null : (hour % 12) * 30 + minute * 0.5
  const minuteAngle = hour == null ? null : minute * 6
  return (
    <span className="clock" data-minute={hour == null ? undefined : minute}>
      <img src={`${import.meta.env.BASE_URL}clock.webp`} alt="" draggable={false} decoding="async" />
      {hourAngle == null || minuteAngle == null ? null : (
        <>
          <span className="clock-rotor" style={{ transform: `rotate(${minuteAngle}deg)` }}>
            <i className="hand minute" />
          </span>
          <span className="clock-rotor" style={{ transform: `rotate(${hourAngle}deg)` }}>
            <i className="hand hour" />
          </span>
        </>
      )}
    </span>
  )
}
