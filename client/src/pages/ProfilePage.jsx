import { useRef, useState } from 'react';
import { Building2, Hash, Mail, MapPin, Save, User, UserCog } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { updateProfile } from '../store/authSlice.js';

export default function ProfilePage({ onNotify }) {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);

  const nameParts = String(user?.name || '').trim().split(' ');
  const [firstName, setFirstName] = useState(nameParts[0] || '');
  const [lastName, setLastName] = useState(nameParts.slice(1).join(' ') || '');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || '');
  const [zipCode, setZipCode] = useState(user?.zipCode || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const [zoom, setZoom] = useState(1);
  const dragRef = useRef(null);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(String(reader.result || ''));
      setPosX(50);
      setPosY(50);
      setZoom(1);
    };
    reader.readAsDataURL(file);
  }

  function handlePointerDown(e) {
    if (!avatar) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: posX, origY: posY };
  }

  function handlePointerMove(e) {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPosX(Math.max(0, Math.min(100, dragRef.current.origX - dx * 0.5)));
    setPosY(Math.max(0, Math.min(100, dragRef.current.origY - dy * 0.5)));
  }

  function handlePointerUp() {
    dragRef.current = null;
  }

  async function renderCroppedAvatar() {
    if (!avatar) return '';
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const baseScale = Math.max(size / img.width, size / img.height);
        const scale = baseScale * zoom;
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const offsetX = (size - drawW) * (posX / 100);
        const offsetY = (size - drawH) * (posY / 100);

        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => resolve(avatar);
      img.src = avatar;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const finalAvatar = await renderCroppedAvatar();
    const res = await dispatch(
      updateProfile({
        id: user.id,
        name: fullName || user.name,
        avatar: finalAvatar,
        address,
        city,
        zipCode
      })
    );
    if (updateProfile.fulfilled.match(res)) {
      setAvatar(finalAvatar);
      setPosX(50);
      setPosY(50);
      setZoom(1);
      onNotify?.('Profile updated successfully!');
    } else {
      onNotify?.(res.payload || 'Failed to update profile');
    }
  }

  return (
    <main className="container page-pad">
      <div className="profile-tabs">
        <span className="cat-chip active">Profile</span>
        <Link to="/orders" className="cat-chip">
          Orders
        </Link>
        <Link to="/contact" className="cat-chip">
          Contact
        </Link>
      </div>

      <h1
        style={{
          textAlign: 'center',
          fontSize: '1.85rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.55rem'
        }}
      >
        <UserCog size={32} color="var(--accent)" />
        Update Profile
      </h1>

      <div className="profile-layout">
        <div className="profile-avatar-box">
          <div
            className="profile-avatar-circle"
            style={{ cursor: avatar ? 'grab' : 'default', userSelect: 'none' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            title={avatar ? 'Drag to reposition photo' : ''}
          >
            {avatar ? (
              <img
                src={avatar}
                alt={user?.name}
                draggable={false}
                style={{
                  objectPosition: `${posX}% ${posY}%`,
                  transform: `scale(${zoom})`
                }}
              />
            ) : (
              <User size={56} color="#94a3b8" />
            )}
          </div>

          <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
            Change Picture
            <input type="file" accept="image/*" hidden onChange={handleFileChange} />
          </label>
        </div>

        <form className="panel" onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.9rem', marginBottom: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <label className="field-label">
              <span className="field-label-title">
                <User size={14} /> First Name
              </span>
              <input
                required
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </label>
            <label className="field-label">
              <span className="field-label-title">
                <User size={14} /> Last Name
              </span>
              <input
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </label>
          </div>

          <label className="field-label">
            <span className="field-label-title">
              <Mail size={14} /> Email
            </span>
            <input disabled value={user?.email || ''} style={{ opacity: 0.7 }} />
          </label>

          <label className="field-label">
            <span className="field-label-title">
              <MapPin size={14} /> Address
            </span>
            <input
              placeholder="Enter Your Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <label className="field-label">
              <span className="field-label-title">
                <Building2 size={14} /> City
              </span>
              <input
                placeholder="Enter Your City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </label>
            <label className="field-label">
              <span className="field-label-title">
                <Hash size={14} /> Zip Code
              </span>
              <input
                placeholder="Enter Your ZipCode"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
              />
            </label>
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: '0.35rem' }}>
            <Save size={16} />
            {loading ? 'Updating...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </main>
  );
}
