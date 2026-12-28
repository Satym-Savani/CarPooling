export default function AdminHomePage() {
  return (
    <main style={{ fontFamily: 'sans-serif', padding: 32, backgroundColor: '#F8FAF7', minHeight: '100vh' }}>
      <h1 style={{ color: '#172B3A', marginBottom: 8 }}>Sahyatra Operations Console</h1>
      <p style={{ color: '#3F4942', marginBottom: 24 }}>
        Driver KYC verification (Aadhaar &amp; Driving Licence), ride moderation, and UPI payout settlement.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
        <div style={{ background: '#FFFFFF', padding: 20, borderRadius: 12, border: '1px solid #C4C8C2' }}>
          <strong style={{ color: '#146B45', fontSize: 24 }}>14</strong>
          <div style={{ color: '#576159', fontSize: 13 }}>Pending Driver Verifications</div>
        </div>
        <div style={{ background: '#FFFFFF', padding: 20, borderRadius: 12, border: '1px solid #C4C8C2' }}>
          <strong style={{ color: '#146B45', fontSize: 24 }}>160</strong>
          <div style={{ color: '#576159', fontSize: 13 }}>Active Gujarat &amp; Mumbai Rides</div>
        </div>
        <div style={{ background: '#FFFFFF', padding: 20, borderRadius: 12, border: '1px solid #C4C8C2' }}>
          <strong style={{ color: '#146B45', fontSize: 24 }}>99.4%</strong>
          <div style={{ color: '#576159', fontSize: 13 }}>UPI Settlement Success</div>
        </div>
      </div>
    </main>
  );
}
