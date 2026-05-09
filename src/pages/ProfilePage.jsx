import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { changePasswordRequest, uploadAvatarRequest, patchProfileRequest } from '../utils/api';

function ProfilePage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName || '');
      setEmail(currentUser.email || '');
      setPhoneNumber(currentUser.phoneNumber || '');
    }
  }, [currentUser]);

  function readSession() {
    try {
      const raw = localStorage.getItem('traffic_web_session');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async function handleUpdateProfile(e) {
    e.preventDefault();
    setMessage('');
    const session = readSession();
    if (!session?.accessToken) {
      setMessage('Vui lòng đăng nhập để cập nhật thông tin.');
      return;
    }

    setLoading(true);
    try {
      const res = await patchProfileRequest(session.accessToken, {
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
      });
      
      // Update localStorage with new user info
      if (res.user) {
        const parsed = JSON.parse(localStorage.getItem('traffic_web_session'));
        parsed.fullName = res.user.fullName || fullName;
        parsed.email = res.user.email || email;
        parsed.phoneNumber = res.user.phoneNumber || phoneNumber;
        localStorage.setItem('traffic_web_session', JSON.stringify(parsed));
      }
      
      setMessage('Cập nhật thông tin thành công.');
    } catch (err) {
      setMessage(err.message || 'Lỗi khi cập nhật thông tin.');
    } finally {
      setLoading(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setMessage('');
    const session = readSession();
    if (!session?.accessToken) {
      setMessage('Vui lòng đăng nhập để thay đổi mật khẩu.');
      return;
    }

    setLoading(true);
    try {
      await changePasswordRequest(session.accessToken, {
        currentPassword,
        newPassword,
      });
      setMessage('Đổi mật khẩu thành công.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setMessage(err.message || 'Lỗi khi đổi mật khẩu.');
    } finally {
      setLoading(false);
    }
  }

  function handleAvatarSelected(e) {
    const f = e.target.files?.[0] || null;
    setAvatarFile(f);
    if (f) setAvatarPreview(URL.createObjectURL(f));
    else setAvatarPreview(null);
  }

  async function handleUploadAvatar(e) {
    e.preventDefault();
    setMessage('');
    const session = readSession();
    if (!session?.accessToken) {
      setMessage('Vui lòng đăng nhập để tải avatar.');
      return;
    }

    if (!avatarFile) {
      setMessage('Chọn file avatar trước.');
      return;
    }

    setLoading(true);
    try {
      const res = await uploadAvatarRequest(session.accessToken, avatarFile);
      // update local session if backend returned avatar url
      try {
        const raw = localStorage.getItem('traffic_web_session');
        if (raw) {
          const parsed = JSON.parse(raw);
          parsed.avatar = res.avatar || res.avatarUrl || parsed.avatar;
          localStorage.setItem('traffic_web_session', JSON.stringify(parsed));
        }
      } catch {}

      setMessage('Tải avatar thành công.');
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (err) {
      setMessage(err.message || 'Lỗi khi tải avatar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '40px 20px' }}>
      <div style={{ maxWidth: 650, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: '#fff', margin: '0 0 8px 0' }}>⚙️ Cài đặt hồ sơ</h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>Quản lý thông tin tài khoản và bảo mật</p>
        </div>

        {/* User Info Card */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, marginBottom: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: 18, fontWeight: 600, color: '#333' }}>👤 Thông tin người dùng</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <p style={{ margin: '0 0 4px 0', fontSize: 12, fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Tên đầy đủ</p>
              <p style={{ margin: 0, fontSize: 16, color: '#333', fontWeight: 500 }}>{fullName || '—'}</p>
            </div>
            <div>
              <p style={{ margin: '0 0 4px 0', fontSize: 12, fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Email</p>
              <p style={{ margin: 0, fontSize: 16, color: '#333', fontWeight: 500 }}>{email || '—'}</p>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <p style={{ margin: '0 0 4px 0', fontSize: 12, fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Số điện thoại</p>
              <p style={{ margin: 0, fontSize: 16, color: '#333', fontWeight: 500 }}>{phoneNumber || 'Chưa cập nhật'}</p>
            </div>
          </div>
        </div>

        {/* Profile Info Edit Section */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: 18, fontWeight: 600, color: '#333' }}>📋 Chỉnh sửa thông tin</h3>
          <form onSubmit={handleUpdateProfile}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600, color: '#333' }}>Tên đầy đủ *</label>
              <input 
                type="text" 
                value={fullName} 
                onChange={(e) => setFullName(e.target.value)} 
                placeholder="Nhập tên của bạn"
                required
                style={{ width: '100%', padding: '12px 14px', fontSize: 14, border: '1px solid #e0e0e0', borderRadius: 8, boxSizing: 'border-box', fontFamily: 'inherit' }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600, color: '#333' }}>Email *</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="Nhập email của bạn"
                required
                style={{ width: '100%', padding: '12px 14px', fontSize: 14, border: '1px solid #e0e0e0', borderRadius: 8, boxSizing: 'border-box', fontFamily: 'inherit' }}
              />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600, color: '#333' }}>Số điện thoại (tùy chọn)</label>
              <input 
                type="tel" 
                value={phoneNumber} 
                onChange={(e) => setPhoneNumber(e.target.value)} 
                placeholder="Nhập số điện thoại"
                style={{ width: '100%', padding: '12px 14px', fontSize: 14, border: '1px solid #e0e0e0', borderRadius: 8, boxSizing: 'border-box', fontFamily: 'inherit' }}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              style={{ width: '100%', padding: '12px 16px', fontSize: 16, fontWeight: 600, background: loading ? '#ccc' : '#667eea', color: '#fff', border: 'none', borderRadius: 8, cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.3s' }}
              onMouseOver={(e) => !loading && (e.target.style.background = '#5568d3')}
              onMouseOut={(e) => !loading && (e.target.style.background = '#667eea')}
            >
              {loading ? 'Đang cập nhật...' : '💾 Cập nhật thông tin'}
            </button>
          </form>
        </div>

        {/* Change Password Section */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: 18, fontWeight: 600, color: '#333' }}>🔐 Thay đổi mật khẩu</h3>
          <form onSubmit={handleChangePassword}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600, color: '#333' }}>Mật khẩu hiện tại *</label>
              <input 
                type="password" 
                value={currentPassword} 
                onChange={(e) => setCurrentPassword(e.target.value)} 
                placeholder="Nhập mật khẩu hiện tại"
                required
                style={{ width: '100%', padding: '12px 14px', fontSize: 14, border: '1px solid #e0e0e0', borderRadius: 8, boxSizing: 'border-box', fontFamily: 'inherit' }}
              />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600, color: '#333' }}>Mật khẩu mới *</label>
              <input 
                type="password" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)} 
                placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                required
                style={{ width: '100%', padding: '12px 14px', fontSize: 14, border: '1px solid #e0e0e0', borderRadius: 8, boxSizing: 'border-box', fontFamily: 'inherit' }}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              style={{ width: '100%', padding: '12px 16px', fontSize: 16, fontWeight: 600, background: loading ? '#ccc' : '#764ba2', color: '#fff', border: 'none', borderRadius: 8, cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.3s' }}
              onMouseOver={(e) => !loading && (e.target.style.background = '#63408a')}
              onMouseOut={(e) => !loading && (e.target.style.background = '#764ba2')}
            >
              {loading ? 'Đang xử lý...' : '🔒 Thay đổi mật khẩu'}
            </button>
          </form>
        </div>

        {/* Avatar Upload Section */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: 18, fontWeight: 600, color: '#333' }}>🖼️ Ảnh đại diện</h3>
          <form onSubmit={handleUploadAvatar}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 12, fontSize: 14, fontWeight: 600, color: '#333' }}>Chọn file ảnh</label>
              <label style={{ display: 'block', padding: '20px', border: '2px dashed #e0e0e0', borderRadius: 8, textAlign: 'center', cursor: 'pointer', background: '#fafafa', transition: 'all 0.3s' }}>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleAvatarSelected}
                  style={{ display: 'none' }}
                />
                <p style={{ margin: 0, fontSize: 14, color: '#666' }}>
                  {avatarFile ? `✓ ${avatarFile.name}` : '📁 Nhấn để chọn hoặc kéo thả'}
                </p>
              </label>
            </div>

            {avatarPreview ? (
              <div style={{ marginBottom: 16, textAlign: 'center' }}>
                <img src={avatarPreview} alt="preview" style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }} />
              </div>
            ) : null}

            <button 
              type="submit" 
              disabled={loading || !avatarFile} 
              style={{ width: '100%', padding: '12px 16px', fontSize: 16, fontWeight: 600, background: loading || !avatarFile ? '#ccc' : '#667eea', color: '#fff', border: 'none', borderRadius: 8, cursor: loading || !avatarFile ? 'not-allowed' : 'pointer', transition: 'background 0.3s' }}
              onMouseOver={(e) => !loading && avatarFile && (e.target.style.background = '#5568d3')}
              onMouseOut={(e) => !loading && avatarFile && (e.target.style.background = '#667eea')}
            >
              {loading ? 'Đang tải lên...' : '☁️ Tải lên ảnh đại diện'}
            </button>
          </form>
        </div>

        {/* Message */}
        {message ? (
          <div style={{ background: message.includes('thành công') ? '#d4edda' : '#f8d7da', border: `1px solid ${message.includes('thành công') ? '#c3e6cb' : '#f5c6cb'}`, color: message.includes('thành công') ? '#155724' : '#721c24', padding: 16, borderRadius: 8, marginBottom: 24 }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>
              {message.includes('thành công') ? '✅ ' : '❌ '}
              {message}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default ProfilePage;
