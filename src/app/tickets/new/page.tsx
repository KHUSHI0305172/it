'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewTicketPage() {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [companySearch, setCompanySearch] = useState('');
  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [ticketGenerated, setTicketGenerated] = useState(false);
  const [ticketNumber, setTicketNumber] = useState('');
  const [loading, setLoading] = useState(false);
  
  // CAPTCHA states
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaCode, setCaptchaCode] = useState('');

  const menuItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/companies', icon: '🏢', label: 'Companies' },
    { path: '/devices', icon: '💻', label: 'Devices' },
    { path: '/tickets', icon: '🎫', label: 'Tickets' },
    { path: '/reports', icon: '📈', label: 'Reports' },
    { path: '/settings', icon: '⚙️', label: 'Settings' },
  ];

  // Mock companies data (replace with your actual data)
  const companies = [
    { id: 1, name: 'Tech Solutions Inc', location: 'Ahmedabad', contact: '9876543210' },
    { id: 2, name: 'Digital World', location: 'Surat', contact: '9876543211' },
    { id: 3, name: 'Info Systems', location: 'Vadodara', contact: '9876543212' },
    { id: 4, name: 'Global IT Services', location: 'Rajkot', contact: '9876543213' },
    { id: 5, name: 'Smart Solutions', location: 'Gandhinagar', contact: '9876543214' },
  ];

  // Product catalog by category
  const productCatalog: Record<string, string[]> = {
    'Mobile': ['iPhone 13', 'iPhone 14', 'Samsung S23', 'Samsung S24', 'OnePlus 11', 'Google Pixel 8'],
    'Laptop': ['Dell XPS', 'HP Pavilion', 'Lenovo ThinkPad', 'MacBook Pro', 'MacBook Air', 'ASUS ROG'],
    'Desktop': ['Dell Optiplex', 'HP EliteDesk', 'Lenovo ThinkCentre', 'Custom Build', 'iMac'],
    'Printer': ['HP LaserJet', 'Canon Pixma', 'Epson L3150', 'Brother DCP', 'Samsung Printer'],
    'Tablet': ['iPad Pro', 'iPad Air', 'Samsung Tab S9', 'Lenovo Tab', 'Mi Pad'],
    'Camera': ['Canon EOS', 'Nikon DSLR', 'Sony Alpha', 'GoPro', 'DJI Osmo'],
    'Other': ['Projector', 'Router', 'Hard Drive', 'Monitor', 'Accessories']
  };

  // Filter companies based on search
  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(companySearch.toLowerCase())
  );

  // Filter products based on selected category
  const filteredProducts = selectedCategory ? productCatalog[selectedCategory] || [] : [];

  // Generate random CAPTCHA code
  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // Initialize CAPTCHA
  useState(() => {
    setCaptchaCode(generateCaptcha());
  }, []);

  // Refresh CAPTCHA
  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptcha());
    setCaptchaInput('');
    setCaptchaError('');
    setCaptchaVerified(false);
  };

  // Verify CAPTCHA
  const verifyCaptcha = () => {
    if (captchaInput.toUpperCase() === captchaCode) {
      setCaptchaVerified(true);
      setCaptchaError('');
      return true;
    } else {
      setCaptchaError('❌ Invalid CAPTCHA. Please try again.');
      setCaptchaVerified(false);
      refreshCaptcha();
      return false;
    }
  };

  // =============================================
  // TICKET FUNCTIONS
  // =============================================

  const generateTicketNumber = (): string => {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `TKT-${year}${month}${day}-${random}`;
  };

  const validatePhone = (phone: string): boolean => {
    const cleanPhone = phone.replace(/\D/g, '');
    return cleanPhone.length >= 10 && cleanPhone.length <= 15;
  };

  const formatWhatsAppMessage = (data: any, ticketId: string): string => {
    const message = `🔔 *NEW SUPPORT TICKET* 🔔

━━━━━━━━━━━━━━━━━━━
📋 *TICKET DETAILS*
━━━━━━━━━━━━━━━━━━━
🆔 *Ticket Number:* ${ticketId}
🏢 *Company:* ${data.company}
📅 *Date:* ${new Date().toLocaleDateString('en-IN')}
⏰ *Time:* ${new Date().toLocaleTimeString('en-IN')}

━━━━━━━━━━━━━━━━━━━
👤 *CONTACT PERSON*
━━━━━━━━━━━━━━━━━━━
📛 *Name:* ${data.contactName}
📞 *Phone:* ${data.contactPhone}
📧 *Email:* ${data.contactEmail || 'Not provided'}

━━━━━━━━━━━━━━━━━━━
📱 *DEVICE INFORMATION*
━━━━━━━━━━━━━━━━━━━
📂 *Category:* ${data.category}
🔧 *Device:* ${data.device}
⚠️ *Problem:* ${data.problem}

━━━━━━━━━━━━━━━━━━━
📝 *PROBLEM DESCRIPTION*
━━━━━━━━━━━━━━━━━━━
${data.description}

━━━━━━━━━━━━━━━━━━━
✅ *Your ticket has been successfully registered!*
🔧 *Our team will contact you shortly.*

Thank you for your patience! 🙏`;

    return message;
  };

  const sendToWhatsApp = (phone: string, message: string): boolean => {
    try {
      const cleanPhone = phone.replace(/\D/g, '');
      const encodedMessage = encodeURIComponent(message);
      const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
      window.open(whatsappUrl, '_blank');
      return true;
    } catch (error) {
      console.error('WhatsApp error:', error);
      return false;
    }
  };

  const saveToHistory = (ticket: any) => {
    try {
      const history = JSON.parse(localStorage.getItem('ticketHistory') || '[]');
      history.unshift({
        ...ticket,
        ticketNumber: ticket.ticketNumber,
        createdAt: new Date().toISOString()
      });
      const limitedHistory = history.slice(0, 20);
      localStorage.setItem('ticketHistory', JSON.stringify(limitedHistory));
    } catch (error) {
      console.error('Error saving to history:', error);
    }
  };

  // =============================================
  // FORM HANDLERS
  // =============================================

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSelectedProduct('');
  };

  const handleCompanySelect = (company: any) => {
    setCompanySearch(company.name);
    // You can auto-fill other fields if needed
  };

  const createNewTicket = (formData: any) => {
    // Verify CAPTCHA first
    if (!captchaVerified) {
      setCaptchaError('❌ Please verify CAPTCHA first.');
      return;
    }

    // Validate phone
    if (!validatePhone(formData.contactPhone)) {
      alert('❌ Please enter a valid phone number (10-15 digits)');
      return;
    }

    setLoading(true);
    
    // Generate ticket number
    const newTicketNumber = generateTicketNumber();
    setTicketNumber(newTicketNumber);
    
    // Prepare ticket data
    const ticketData = {
      ...formData,
      ticketNumber: newTicketNumber
    };

    // Create WhatsApp message
    const message = formatWhatsAppMessage(formData, newTicketNumber);
    
    // Send to WhatsApp
    const sent = sendToWhatsApp(formData.contactPhone, message);
    
    if (sent) {
      // Save to history
      saveToHistory(ticketData);
      
      setTicketGenerated(true);
      
      // Reset form after 5 seconds
      setTimeout(() => {
        setTicketGenerated(false);
        setCompanySearch('');
        setSelectedCategory('');
        setSelectedProduct('');
        setCaptchaInput('');
        setCaptchaVerified(false);
        refreshCaptcha();
        setLoading(false);
      }, 5000);
    } else {
      alert('❌ Error opening WhatsApp. Please try again.');
      setLoading(false);
    }
  };

  // =============================================
  // STYLES
  // =============================================

  const styles = {
    container: {
      maxWidth: '900px',
      margin: '0 auto',
      padding: '30px 20px'
    },
    header: {
      fontSize: '32px',
      fontWeight: '700',
      color: '#075e54',
      marginBottom: '10px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    headerIcon: {
      fontSize: '40px'
    },
    subHeader: {
      fontSize: '15px',
      color: '#4b5563',
      marginBottom: '30px',
      padding: '15px 20px',
      background: '#f0f9ff',
      borderRadius: '12px',
      borderLeft: '4px solid #25D366',
      lineHeight: '1.6'
    },
    successMessage: {
      background: '#d4edda',
      color: '#155724',
      padding: '20px',
      borderRadius: '12px',
      marginBottom: '25px',
      textAlign: 'center' as const,
      border: '1px solid #c3e6cb',
      animation: 'slideDown 0.3s ease'
    },
    successIcon: {
      fontSize: '48px',
      marginBottom: '10px',
      display: 'block'
    },
    successTitle: {
      fontSize: '20px',
      fontWeight: '600',
      marginBottom: '8px'
    },
    successText: {
      fontSize: '15px',
      marginBottom: '5px'
    },
    ticketNumber: {
      background: '#155724',
      color: 'white',
      padding: '8px 16px',
      borderRadius: '30px',
      display: 'inline-block',
      marginTop: '10px',
      fontSize: '18px',
      fontWeight: '600'
    },
    form: {
      background: 'white',
      padding: '35px',
      borderRadius: '16px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
      border: '1px solid #e5e7eb'
    },
    section: {
      marginBottom: '35px'
    },
    sectionTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '20px',
      paddingBottom: '12px',
      borderBottom: '2px solid #e5e7eb',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    grid2: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '20px'
    },
    fullWidth: {
      gridColumn: 'span 2'
    },
    fieldGroup: {
      marginBottom: '5px'
    },
    label: {
      display: 'block',
      marginBottom: '6px',
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151'
    },
    required: {
      color: '#dc2626',
      marginLeft: '4px'
    },
    input: {
      width: '100%',
      padding: '12px 14px',
      border: '1.5px solid #d1d5db',
      borderRadius: '10px',
      fontSize: '15px',
      transition: 'all 0.2s',
      outline: 'none',
      backgroundColor: 'white'
    },
    textarea: {
      width: '100%',
      padding: '12px 14px',
      border: '1.5px solid #d1d5db',
      borderRadius: '10px',
      fontSize: '15px',
      resize: 'vertical' as const,
      minHeight: '120px',
      outline: 'none',
      fontFamily: 'inherit'
    },
    select: {
      width: '100%',
      padding: '12px 14px',
      border: '1.5px solid #d1d5db',
      borderRadius: '10px',
      fontSize: '15px',
      backgroundColor: 'white',
      outline: 'none',
      cursor: 'pointer'
    },
    hint: {
      fontSize: '12px',
      color: '#6b7280',
      marginTop: '6px'
    },
    categoryContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '8px',
      marginBottom: '15px'
    },
    categoryButton: (category: string, isSelected: boolean) => ({
      padding: '10px',
      background: isSelected ? '#3b82f6' : '#f3f4f6',
      color: isSelected ? 'white' : '#374151',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '500',
      transition: 'all 0.2s'
    }),
    dropdown: {
      position: 'absolute' as const,
      top: '100%',
      left: 0,
      right: 0,
      background: 'white',
      border: '1px solid #ddd',
      borderRadius: '8px',
      maxHeight: '200px',
      overflow: 'auto',
      zIndex: 1000,
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
    },
    dropdownItem: {
      padding: '12px',
      cursor: 'pointer',
      borderBottom: '1px solid #f0f0f0'
    },
    captchaContainer: {
      background: '#f8f9fa',
      padding: '20px',
      borderRadius: '12px',
      marginBottom: '25px',
      border: '1px solid #e9ecef'
    },
    captchaBox: {
      background: '#2d3748',
      color: 'white',
      padding: '15px 20px',
      borderRadius: '8px',
      fontSize: '28px',
      fontWeight: 'bold',
      letterSpacing: '8px',
      textAlign: 'center' as const,
      fontFamily: 'monospace',
      marginBottom: '15px',
      border: '2px solid #4a5568'
    },
    captchaInputGroup: {
      display: 'flex',
      gap: '10px',
      alignItems: 'center'
    },
    captchaInput: {
      flex: 2,
      padding: '12px 14px',
      border: '1.5px solid #d1d5db',
      borderRadius: '10px',
      fontSize: '16px',
      outline: 'none'
    },
    captchaButton: {
      flex: 1,
      padding: '12px',
      background: '#3b82f6',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer'
    },
    captchaRefresh: {
      padding: '12px',
      background: '#6c757d',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      fontSize: '14px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '5px'
    },
    captchaVerified: {
      background: '#d1fae5',
      color: '#166534',
      padding: '10px',
      borderRadius: '8px',
      marginTop: '10px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    captchaError: {
      background: '#fee2e2',
      color: '#991b1b',
      padding: '10px',
      borderRadius: '8px',
      marginTop: '10px'
    },
    checkboxContainer: {
      background: '#f0f9ff',
      padding: '15px',
      borderRadius: '8px',
      marginBottom: '15px'
    },
    checkbox: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    buttonGroup: {
      display: 'flex',
      gap: '15px',
      justifyContent: 'flex-end',
      marginTop: '35px',
      paddingTop: '25px',
      borderTop: '2px solid #e5e7eb'
    },
    cancelButton: {
      padding: '14px 30px',
      background: '#f3f4f6',
      color: '#374151',
      border: '1px solid #d1d5db',
      borderRadius: '10px',
      fontSize: '15px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s'
    },
    submitButton: (disabled: boolean) => ({
      padding: '14px 35px',
      background: disabled ? '#9ca3af' : '#25D366',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: disabled ? 'not-allowed' : 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      transition: 'all 0.2s',
      opacity: disabled ? 0.7 : 1
    }),
    footerNote: {
      marginTop: '20px',
      textAlign: 'center' as const,
      fontSize: '13px',
      color: '#6b7280',
      padding: '15px',
      background: '#f9fafb',
      borderRadius: '10px'
    }
  };

  // Focus handlers
  const handleFocus = (e: any) => {
    e.target.style.borderColor = '#25D366';
    e.target.style.boxShadow = '0 0 0 3px rgba(37, 211, 102, 0.1)';
  };

  const handleBlur = (e: any) => {
    e.target.style.borderColor = '#d1d5db';
    e.target.style.boxShadow = 'none';
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <div style={{
        width: collapsed ? '70px' : '250px',
        height: '100vh',
        background: '#1e293b',
        color: 'white',
        position: 'fixed',
        left: 0,
        top: 0,
        transition: 'width 0.3s',
        overflow: 'hidden',
        zIndex: 1000
      }}>
        {/* Logo */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #334155',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          {!collapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                background: '#3b82f6',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                fontWeight: 'bold'
              }}>
                IT
              </div>
              <h3 style={{ margin: 0, color: 'white', fontSize: '16px' }}>Asset Manager</h3>
            </div>
          )}
          {collapsed && (
            <div style={{
              width: '32px',
              height: '32px',
              background: '#3b82f6',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              fontWeight: 'bold',
              margin: '0 auto'
            }}>
              IT
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{
              background: '#334155',
              border: 'none',
              color: 'white',
              padding: '5px 10px',
              borderRadius: '5px',
              cursor: 'pointer',
              marginLeft: collapsed ? '0' : '10px'
            }}
          >
            {collapsed ? '→' : '←'}
          </button>
        </div>

        {/* Menu Items */}
        <div style={{ padding: '10px 0' }}>
          {menuItems.map((item) => (
            <div
              key={item.path}
              onClick={() => router.push(item.path)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '12px 20px',
                cursor: 'pointer',
                background: item.path === '/tickets' ? '#334155' : 'transparent',
                borderLeft: item.path === '/tickets' ? '4px solid #3b82f6' : '4px solid transparent'
              }}
            >
              <span style={{ fontSize: '20px', minWidth: '30px' }}>{item.icon}</span>
              {!collapsed && <span style={{ marginLeft: '10px' }}>{item.label}</span>}
            </div>
          ))}
        </div>

        {/* User Info */}
        {!collapsed && (
          <div style={{
            position: 'absolute',
            bottom: 0,
            width: '100%',
            padding: '20px',
            borderTop: '1px solid #334155'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                background: '#3b82f6',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold'
              }}>
                A
              </div>
              <div>
                <div style={{ fontWeight: 'bold' }}>Admin User</div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>admin@itasset.com</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div style={{ 
        marginLeft: collapsed ? '70px' : '250px', 
        flex: 1, 
        background: '#f3f4f6',
        minHeight: '100vh',
        transition: 'margin-left 0.3s',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          background: 'white',
          padding: '20px 30px',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}>
          <h1 style={{ margin: 0, fontSize: '24px', color: '#1f2937' }}>Create New Ticket</h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <button style={{
              background: '#f3f4f6',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative'
            }}>
              🔔
              <span style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                width: '8px',
                height: '8px',
                background: '#25D366',
                borderRadius: '50%'
              }}></span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '30px', flex: 1 }}>
          {/* Header */}
          <div style={styles.header}>
            <span style={styles.headerIcon}>📱</span>
            Create New WhatsApp Ticket
          </div>

          {/* Info Message */}
          <div style={styles.subHeader}>
            <strong>⚡ Important:</strong> After filling the form, WhatsApp will open automatically with pre-filled ticket information. Please fill all details accurately.
          </div>

          {/* Success Message */}
          {ticketGenerated && (
            <div style={styles.successMessage}>
              <span style={styles.successIcon}>✅</span>
              <div style={styles.successTitle}>Ticket Created Successfully!</div>
              <div style={styles.successText}>Your ticket number:</div>
              <div style={styles.ticketNumber}>{ticketNumber}</div>
              <div style={{ marginTop: '15px', fontSize: '14px' }}>
                ⏳ Opening WhatsApp... Please wait
              </div>
            </div>
          )}

          {/* Main Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = {
                company: (e.target as any).company.value,
                contactName: (e.target as any).contactName.value,
                contactPhone: (e.target as any).contactPhone.value,
                contactEmail: (e.target as any).contactEmail.value,
                device: (e.target as any).device.value,
                problem: (e.target as any).problem.value,
                description: (e.target as any).description.value,
                category: (e.target as any).category.value
              };
              createNewTicket(formData);
            }}
            style={styles.form}
          >
            {/* ===== COMPANY INFORMATION ===== */}
            <div style={styles.section}>
              <div style={styles.sectionTitle}>
                <span>🏢</span> Company Information
              </div>

              {/* Company Search with Dropdown */}
              <div style={{ position: 'relative', marginBottom: '20px' }}>
                <label style={styles.label}>
                  Company Name <span style={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  name="company"
                  placeholder="Type to search company..."
                  value={companySearch}
                  onChange={(e) => {
                    setCompanySearch(e.target.value);
                    setShowCompanyDropdown(true);
                  }}
                  onFocus={() => setShowCompanyDropdown(true)}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  style={styles.input}
                  required
                />
                {showCompanyDropdown && companySearch && (
                  <div style={styles.dropdown}>
                    {filteredCompanies.map(company => (
                      <div
                        key={company.id}
                        onClick={() => {
                          handleCompanySelect(company);
                          (document.querySelector('input[name="company"]') as HTMLInputElement).value = company.name;
                          setShowCompanyDropdown(false);
                        }}
                        style={styles.dropdownItem}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#f3f4f6'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                      >
                        <div style={{ fontWeight: '500' }}>{company.name}</div>
                        <div style={{ fontSize: '11px', color: '#666' }}>{company.location} - {company.contact}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Contact Person and Phone */}
              <div style={styles.grid2}>
                <div>
                  <label style={styles.label}>
                    Contact Person <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    name="contactName"
                    placeholder="Contact Person"
                    required
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    style={styles.input}
                  />
                </div>
                
                <div>
                  <label style={styles.label}>
                    Phone Number <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="tel"
                    name="contactPhone"
                    placeholder="e.g., 919876543210"
                    required
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    style={styles.input}
                  />
                  <div style={styles.hint}>With country code (91 for India)</div>
                </div>
              </div>

              {/* Email */}
              <div style={{ marginTop: '15px' }}>
                <label style={styles.label}>
                  Email Address <span style={styles.required}>*</span>
                </label>
                <input
                  type="email"
                  name="contactEmail"
                  placeholder="email@example.com"
                  required
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  style={styles.input}
                />
              </div>
            </div>

            {/* ===== DEVICE INFORMATION ===== */}
            <div style={styles.section}>
              <div style={styles.sectionTitle}>
                <span>📱</span> Device Information
              </div>

              {/* Category Selection */}
              <div style={{ marginBottom: '20px' }}>
                <label style={styles.label}>
                  Device Category <span style={styles.required}>*</span>
                </label>
                <div style={styles.categoryContainer}>
                  {Object.keys(productCatalog).map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        handleCategoryChange(category);
                        (document.querySelector('select[name="category"]') as HTMLSelectElement).value = category;
                      }}
                      style={styles.categoryButton(category, selectedCategory === category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>
                <select name="category" required style={{ display: 'none' }}>
                  <option value="">Select Category</option>
                  {Object.keys(productCatalog).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Product Selection */}
              {selectedCategory && (
                <div style={{ marginBottom: '20px' }}>
                  <label style={styles.label}>
                    Select Device/Product <span style={styles.required}>*</span>
                  </label>
                  <select
                    name="device"
                    required
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    style={styles.select}
                  >
                    <option value="">Select {selectedCategory}</option>
                    {filteredProducts.map((product) => (
                      <option key={product} value={product}>{product}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Problem Title */}
              <div style={{ marginBottom: '20px' }}>
                <label style={styles.label}>
                  Problem Title <span style={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  name="problem"
                  placeholder="e.g., Device not charging, Screen broken, Slow performance"
                  required
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  style={styles.input}
                />
              </div>
            </div>

            {/* ===== PROBLEM DESCRIPTION ===== */}
            <div style={styles.section}>
              <div style={styles.sectionTitle}>
                <span>📝</span> Problem Description
              </div>

              <div>
                <label style={styles.label}>
                  Detailed Description <span style={styles.required}>*</span>
                </label>
                <textarea
                  name="description"
                  placeholder="Please describe the problem in detail... What happened? When did it start? Any error messages?"
                  rows={4}
                  required
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  style={styles.textarea}
                />
              </div>
            </div>

            {/* ===== CAPTCHA VERIFICATION ===== */}
            <div style={styles.captchaContainer}>
              <div style={styles.sectionTitle}>
                <span>🔒</span> Security Verification
              </div>
              
              {/* CAPTCHA Display */}
              <div style={styles.captchaBox}>
                {captchaCode}
              </div>

              {/* CAPTCHA Input */}
              <div style={styles.captchaInputGroup}>
                <input
                  type="text"
                  placeholder="Enter the code above"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                  style={styles.captchaInput}
                  maxLength={6}
                  disabled={captchaVerified}
                />
                <button
                  type="button"
                  onClick={verifyCaptcha}
                  style={styles.captchaButton}
                  disabled={captchaVerified}
                >
                  {captchaVerified ? '✓ Verified' : 'Verify'}
                </button>
                <button
                  type="button"
                  onClick={refreshCaptcha}
                  style={styles.captchaRefresh}
                >
                  🔄 Refresh
                </button>
              </div>

              {/* CAPTCHA Status Messages */}
              {captchaVerified && (
                <div style={styles.captchaVerified}>
                  <span>✅</span> CAPTCHA verified successfully!
                </div>
              )}
              
              {captchaError && (
                <div style={styles.captchaError}>
                  {captchaError}
                </div>
              )}
            </div>

            {/* ===== WHATSAPP NOTIFICATION ===== */}
            <div style={styles.checkboxContainer}>
              <label style={styles.checkbox}>
                <input type="checkbox" defaultChecked />
                <span>Send WhatsApp notification to customer when ticket is created</span>
              </label>
            </div>

            {/* ===== FORM ACTIONS ===== */}
            <div style={styles.buttonGroup}>
              <button
                type="button"
                onClick={() => router.push('/tickets')}
                style={styles.cancelButton}
                onMouseEnter={(e) => e.currentTarget.style.background = '#e5e7eb'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#f3f4f6'}
              >
                Cancel
              </button>
              
              <button
                type="submit"
                disabled={loading || !captchaVerified}
                style={styles.submitButton(loading || !captchaVerified)}
                onMouseEnter={(e) => {
                  if (!loading && captchaVerified) {
                    e.currentTarget.style.background = '#128C7E';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(37, 211, 102, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading && captchaVerified) {
                    e.currentTarget.style.background = '#25D366';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                <span style={{ fontSize: '20px' }}>📱</span>
                {loading ? 'Creating Ticket...' : 'Send'}
              </button>
            </div>
          </form>

          {/* Footer Note */}
          <div style={styles.footerNote}>
            <strong>📝 Note:</strong> After creating the ticket, WhatsApp will open automatically. Your last 20 tickets will be saved in browser history.
          </div>
        </div>

        {/* Footer with Copyright */}
        <div style={{
          background: 'white',
          padding: '15px 30px',
          borderTop: '1px solid #e5e7eb',
          textAlign: 'center',
          color: '#6b7280',
          fontSize: '14px'
        }}>
          © {new Date().getFullYear()} Dcodes tech. All rights reserved.
        </div>
      </div>

      {/* Global Styles */}
      <style jsx>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        input:focus, textarea:focus, select:focus {
          border-color: #25D366 !important;
          box-shadow: 0 0 0 3px rgba(37, 211, 102, 0.1) !important;
        }
      `}</style>
    </div>
  );
}