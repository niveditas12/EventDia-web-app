import React, { useState, useEffect, useCallback } from 'react';
import '../../components/VendorDashboardComponents/VendorCalendar.css';
import { getVendorAvailability, updateVendorAvailability, deleteVendorAvailability } from '../../api/api';
import toast, { Toaster } from 'react-hot-toast';

const VendorCalendar = () => {
  const [availability, setAvailability] = useState(new Map());
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [selectedStartKey, setSelectedStartKey] = useState(null);
  const [selectedEndKey, setSelectedEndKey] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [apiData, setApiData] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  const dateKey = (y, m, d) => {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  };

  const parseDateKey = (key) => {
    const [y, m, d] = key.split('-').map(Number);
    return { year: y, month: m - 1, day: d };
  };

  const formatMonth = (y, m) => {
    return new Date(y, m, 1).toLocaleString('default', { month: 'long' }) + ' ' + y;
  };

  const formatDisplayDate = (key) => {
    if (!key) return '';
    const [y, m, d] = key.split('-');
    const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const formatDateRange = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const startFormatted = start.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    const endFormatted = end.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

    if (startDate === endDate) {
      return start.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    return `${startFormatted} → ${endFormatted}`;
  };

  // Get today's date at midnight for comparison
  const getTodayKey = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dateKey(today.getFullYear(), today.getMonth(), today.getDate());
  };

  // Check if a date is in the past
  const isPastDate = (key) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());

    return key < todayKey;
  };

  // Check if a date already has a status (is disabled)
  const isDateDisabled = (key) => {
    return availability.has(key);
  };

  // ========== FETCH AVAILABILITY FROM API ==========
  const fetchAvailability = useCallback(async () => {
    try {
      setIsLoading(true);

      const startDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
      const endDate = `${year}-${String(month + 1).padStart(2, '0')}-${new Date(year, month + 1, 0).getDate()}`;

      const response = await getVendorAvailability({
        start_date: startDate,
        end_date: endDate
      });

      if (response.success && response.data) {
        setApiData(response.data);

        const newAvailability = new Map();

        response.data.forEach(item => {
          const startDate = new Date(item.start_date);
          const endDate = new Date(item.end_date);

          const currentDate = new Date(startDate);
          while (currentDate <= endDate) {
            const key = dateKey(
              currentDate.getFullYear(),
              currentDate.getMonth(),
              currentDate.getDate()
            );
            newAvailability.set(key, { status: item.status, id: item.id });
            currentDate.setDate(currentDate.getDate() + 1);
          }
        });

        setAvailability(newAvailability);
      }
    } catch (error) {
      console.error("Error fetching availability:", error);
      toast.error("Failed to load availability data");
    } finally {
      setIsLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  // ========== API CALL TO UPDATE AVAILABILITY ==========
  const updateAvailabilityInAPI = async (startDate, endDate, status) => {
    try {
      setIsSaving(true);

      const requestData = {
        status: status,
        start_date: startDate,
        end_date: endDate,
        reason: status === 'blocked' ? 'Vendor marked as unavailable' : 'Vendor marked as available'
      };

      console.log("Sending availability update:", requestData);

      const response = await updateVendorAvailability(requestData);

      if (response.success) {
        toast.success(`${startDate === endDate ? 'Date' : 'Date range'} marked as ${status} successfully!`);
        await fetchAvailability();
      } else {
        toast.error(response.message || `Failed to mark as ${status}`);
      }
    } catch (error) {
      console.error("Error updating availability:", error);
      toast.error(error.response?.data?.message || "Failed to update availability. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // ========== API CALL TO DELETE AVAILABILITY ==========
  const handleDeleteAvailability = async (id) => {
    try {
      setIsDeleting(true);

      const response = await deleteVendorAvailability(id);

      if (response.success) {
        toast.success('Availability deleted successfully!');
        setShowDeleteConfirm(null);
        await fetchAvailability();
      } else {
        toast.error(response.message || 'Failed to delete availability');
      }
    } catch (error) {
      console.error("Error deleting availability:", error);
      toast.error(error.response?.data?.message || "Failed to delete availability. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const ScheduleList = () => {
    if (apiData.length === 0) {
      return <div className="cal-empty-list">no dates marked yet</div>;
    }

    const sortedData = [...apiData].sort((a, b) =>
      new Date(a.start_date) - new Date(b.start_date)
    );

    return (
      <>
        {sortedData.map((item) => {
          const displayRange = formatDateRange(item.start_date, item.end_date);
          const statusClass = item.status === 'available' ? 'cal-badge-free' : 'cal-badge-blocked';
          const statusText = item.status === 'available' ? 'available' : 'blocked';
          const isPast = new Date(item.end_date) < new Date();

          return (
            <div className="cal-list-item" key={item.id}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
                <span className="cal-item-date">
                  <i className="fas fa-calendar-alt" style={{ marginRight: '6px' }}></i>
                  {displayRange}
                  {isPast && (
                    <span style={{ marginLeft: '8px', fontSize: '0.7rem', color: '#999' }}>
                      (past)
                    </span>
                  )}
                </span>
                {item.reason && item.reason !== "No reason provided" && (
                  <small style={{ color: '#666', fontSize: '0.8rem' }}>{item.reason}</small>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="cal-item-status">
                  <span className={`cal-status-badge ${statusClass}`}>{statusText}</span>
                </span>
                <button
                  onClick={() => setShowDeleteConfirm(item)}
                  className="cal-btn-delete-icon"
                  disabled={isDeleting}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.2rem',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    color: '#dc3545',
                    opacity: isDeleting ? 0.5 : 1
                  }}
                  title="Delete this availability"
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            </div>
          );
        })}
      </>
    );
  };

  const DeleteConfirmationModal = ({ item, onConfirm, onCancel, isDeleting }) => {
    if (!item) return null;

    return (
      <div className="cal-modal-overlay" onClick={onCancel} style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
      }}>
        <div className="cal-modal" onClick={(e) => e.stopPropagation()} style={{
          background: 'white',
          padding: '24px',
          borderRadius: '12px',
          maxWidth: '350px',
          width: '90%',
          textAlign: 'center'
        }}>
          <h3 style={{ marginBottom: '16px', color: '#333', fontSize: '1.2rem' }}>
            Are you sure you want to delete this availability?
          </h3>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '20px' }}>
            <button
              onClick={onCancel}
              disabled={isDeleting}
              style={{
                padding: '8px 20px',
                borderRadius: '6px',
                border: '1px solid #ddd',
                background: 'white',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm(item.id)}
              disabled={isDeleting}
              style={{
                padding: '8px 20px',
                borderRadius: '6px',
                border: 'none',
                background: '#dc3545',
                color: 'white',
                cursor: 'pointer',
                fontSize: '14px',
                opacity: isDeleting ? 0.5 : 1
              }}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    );
  };
  const changeMonth = (delta) => {
    let newMonth = month + delta;
    let newYear = year;

    if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }
    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    }

    setMonth(newMonth);
    setYear(newYear);

    setSelectedStartKey(null);
    setSelectedEndKey(null);
    setIsSelecting(false);
  };

  const resetMonth = () => {
    if (!window.confirm('Remove all free/blocked marks for this month?')) return;
    toast.error("Bulk reset not implemented - please delete individually");
  };

  const handleDayClick = (key) => {
    // Check if date is past
    if (isPastDate(key)) {
      toast.error('Past dates cannot be modified', {
        icon: <i className="fas fa-clock" style={{ color: '#ef4444' }}></i>,
        duration: 2000
      });
      return;
    }

    // Don't allow clicking on disabled dates (dates with status)
    if (isDateDisabled(key)) {
      toast.error('This date already has a status and cannot be modified', {
        icon: <i className="fas fa-lock" style={{ color: '#ef4444' }}></i>,
        duration: 2000
      });
      return;
    }

    if (isSaving) return;

    if (!selectedStartKey) {
      setSelectedStartKey(key);
      setSelectedEndKey(null);
      setIsSelecting(true);
    } else if (isSelecting) {
      const startDate = new Date(parseDateKey(selectedStartKey).year, parseDateKey(selectedStartKey).month, parseDateKey(selectedStartKey).day);
      const endDate = new Date(parseDateKey(key).year, parseDateKey(key).month, parseDateKey(key).day);

      // Check if any date in the range is past or disabled
      const currentDate = new Date(startDate);
      const tempEndDate = new Date(endDate);
      let hasInvalidDate = false;
      let invalidReason = '';

      while (currentDate <= tempEndDate) {
        const checkKey = dateKey(
          currentDate.getFullYear(),
          currentDate.getMonth(),
          currentDate.getDate()
        );

        if (isPastDate(checkKey)) {
          hasInvalidDate = true;
          invalidReason = 'past';
          break;
        }

        if (isDateDisabled(checkKey)) {
          hasInvalidDate = true;
          invalidReason = 'disabled';
          break;
        }

        currentDate.setDate(currentDate.getDate() + 1);
      }

      if (hasInvalidDate) {
        if (invalidReason === 'past') {
          toast.error('Range contains past dates', {
            icon: <i className="fas fa-clock" style={{ color: '#ef4444' }}></i>,
            duration: 3000
          });
        } else {
          toast.error('Range contains dates that already have a status', {
            icon: <i className="fas fa-lock" style={{ color: '#ef4444' }}></i>,
            duration: 3000
          });
        }
        return;
      }

      if (endDate < startDate) {
        setSelectedStartKey(key);
        setSelectedEndKey(selectedStartKey);
      } else {
        setSelectedEndKey(key);
      }
      setIsSelecting(false);
    } else {
      setSelectedStartKey(key);
      setSelectedEndKey(null);
      setIsSelecting(true);
    }
  };

  const isInSelectedRange = (key) => {
    if (!selectedStartKey) return false;
    if (!selectedEndKey) return key === selectedStartKey;

    const keyDate = new Date(parseDateKey(key).year, parseDateKey(key).month, parseDateKey(key).day);
    const startDate = new Date(parseDateKey(selectedStartKey).year, parseDateKey(selectedStartKey).month, parseDateKey(selectedStartKey).day);
    const endDate = new Date(parseDateKey(selectedEndKey).year, parseDateKey(selectedEndKey).month, parseDateKey(selectedEndKey).day);

    return keyDate >= startDate && keyDate <= endDate;
  };

  const setStatus = async (status) => {
    if (!selectedStartKey) {
      toast.error('👉 Tap a date to start selecting a range.');
      return;
    }

    let startDate, endDate;

    if (selectedEndKey) {
      startDate = selectedStartKey;
      endDate = selectedEndKey;
    } else {
      startDate = selectedStartKey;
      endDate = selectedStartKey;
    }

    // Double-check that none of the dates in range are past or disabled
    const start = new Date(parseDateKey(startDate).year, parseDateKey(startDate).month, parseDateKey(startDate).day);
    const end = new Date(parseDateKey(endDate).year, parseDateKey(endDate).month, parseDateKey(endDate).day);

    const currentDate = new Date(start);
    while (currentDate <= end) {
      const checkKey = dateKey(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate()
      );

      if (isPastDate(checkKey)) {
        toast.error('Cannot modify past dates', {
          icon: <i className="fas fa-clock" style={{ color: '#f87171' }}></i>,
          duration: 3000
        });
        return;
      }

      if (isDateDisabled(checkKey)) {
        toast.error('Cannot modify dates that already have a status', {
          icon: <i className="fas fa-lock" style={{ color: '#ef4444' }}></i>,
          duration: 3000
        });
        return;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Update local state
    const newAvailability = new Map(availability);

    currentDate.setTime(start.getTime());
    while (currentDate <= end) {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const day = currentDate.getDate();
      const key = dateKey(year, month, day);

      newAvailability.set(key, { status, id: `temp-${Date.now()}` });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    setAvailability(newAvailability);

    // Call API to persist
    await updateAvailabilityInAPI(startDate, endDate, status);

    setSelectedStartKey(null);
    setSelectedEndKey(null);
    setIsSelecting(false);
  };

  const clearSelection = () => {
    setSelectedStartKey(null);
    setSelectedEndKey(null);
    setIsSelecting(false);
  };

  const Calendar = () => {
    const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    const firstDay = new Date(year, month, 1).getDay();
    const offset = firstDay === 0 ? 6 : firstDay - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];

    weekdays.forEach(w => {
      cells.push(
        <div className="cal-weekday" key={`header-${w}`}>
          {w}
        </div>
      );
    });

    for (let i = 0; i < offset; i++) {
      cells.push(<div className="cal-day cal-empty" key={`empty-start-${i}`} />);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const key = dateKey(year, month, d);
      const status = availability.get(key)?.status;
      const inRange = isInSelectedRange(key);
      const isStart = key === selectedStartKey;
      const isEnd = key === selectedEndKey;
      const past = isPastDate(key);
      const disabled = isDateDisabled(key);
      const notSelectable = past || disabled;

      const cellClasses = ['cal-day'];
      if (status === 'available') cellClasses.push('cal-free');
      if (status === 'blocked') cellClasses.push('cal-blocked');
      if (past) cellClasses.push('cal-past');
      if (disabled) cellClasses.push('cal-disabled');

      if (isStart && isEnd) {
        cellClasses.push('cal-selected', 'cal-range-start', 'cal-range-end');
      } else if (isStart) {
        cellClasses.push('cal-selected', 'cal-range-start');
      } else if (isEnd) {
        cellClasses.push('cal-selected', 'cal-range-end');
      } else if (inRange && !notSelectable) {
        cellClasses.push('cal-selected', 'cal-range-middle');
      }

      let title = '';
      if (past) {
        title = 'Past dates cannot be modified';
      } else if (disabled) {
        title = 'This date already has a status and cannot be modified';
      }

      cells.push(
        <div
          className={cellClasses.join(' ')}
          key={key}
          onClick={() => handleDayClick(key)}
          title={title}
        >
          <span>{d}</span>
          <span className="cal-label">
            {status === 'available' ? 'free' : status === 'blocked' ? 'blocked' : '○'}
          </span>
        </div>
      );
    }

    const total = offset + daysInMonth;
    const remainder = (7 - (total % 7)) % 7;
    for (let i = 0; i < remainder; i++) {
      cells.push(<div className="cal-day cal-empty" key={`empty-end-${i}`} />);
    }

    return <>{cells}</>;
  };

  const getSelectedDisplay = () => {
    if (!selectedStartKey) return ' No date selected';

    if (selectedEndKey) {
      return `Range: ${formatDisplayDate(selectedStartKey)} → ${formatDisplayDate(selectedEndKey)}`;
    }

    if (isSelecting) {
      return ` Start: ${formatDisplayDate(selectedStartKey)} (select end date)`;
    }

    return ` Selected: ${formatDisplayDate(selectedStartKey)}`;
  };

  if (isLoading) {
    return (
      <div className="cal-dashboard">
        <div className="cal-card" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <div className="cal-loading">Loading availability data...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            style: {
              background: '#10B981',
            },
          },
          error: {
            duration: 3000,
            style: {
              background: '#EF4444',
            },
          },
        }}
      />

      <DeleteConfirmationModal
        item={showDeleteConfirm}
        onConfirm={handleDeleteAvailability}
        onCancel={() => setShowDeleteConfirm(null)}
        isDeleting={isDeleting}
      />

      <div className="cal-dashboard">
        <div className="cal-card">
          <div className="cal-header">
            <h2>Manage Availability</h2>
            <div className="cal-month-box">
              <button className="cal-prev-month" onClick={() => changeMonth(-1)} disabled={isSaving}>
                ←
              </button>
              <span className="cal-current-month">{formatMonth(year, month)}</span>
              <button className="cal-next-month" onClick={() => changeMonth(1)} disabled={isSaving}>
                →
              </button>
            </div>
          </div>

          <div className="cal-legend">
            <div className="cal-legend-item">
              <span className="cal-dot cal-free"></span> available
            </div>
            <div className="cal-legend-item">
              <span className="cal-dot cal-blocked"></span> blocked/occupied
            </div>
            <div className="cal-legend-item">
              <span className="cal-dot cal-range"></span> range selected
            </div>
            <div className="cal-legend-item">
              <span className="cal-dot" style={{ background: '#cccccc', border: '2px solid #999999' }}></span> already set (locked)
            </div>
            <div className="cal-legend-item">
              <span className="cal-dot" style={{ background: '#e0e0e0', border: '2px solid #a0a0a0' }}></span> past date
            </div>
          </div>

          <div className="cal-calendar">
            <Calendar />
          </div>

          <div className="cal-selection-info">
            {getSelectedDisplay()}
          </div>

          <div className="cal-action-panel">
            <div className="cal-btn-group">
              <button
                className="cal-btn cal-btn-free"
                onClick={() => setStatus('available')}
                disabled={isSaving || !selectedStartKey}
              >
                {isSaving ? (
                  <i className="fas fa-spinner fa-spin" style={{ marginRight: "6px" }}></i>
                ) : (
                  <i className="fas fa-check" style={{ marginRight: "6px" }}></i>
                )}
                Mark Available
              </button>
              <button
                className="cal-btn cal-btn-blocked"
                onClick={() => setStatus('blocked')}
                disabled={isSaving || !selectedStartKey}
              >
                {isSaving ? (
                  <i className="fas fa-spinner fa-spin" style={{ marginRight: "6px" }}></i>
                ) : (
                  <i className="fas fa-lock" style={{ marginRight: "6px" }}></i>
                )}
                Mark Blocked
              </button>
            </div>
          </div>
          <div className="cal-footer-note">
            {!selectedStartKey ? 'Click first date → click last date to select range → mark' : ''}
          </div>
        </div>

        <div className="cal-list-card">
          <div className="cal-list-title">Live Schedule</div>
          <div className="cal-list-sub">All your marked dates will be shown here</div>
          <div className="cal-schedule-scroll">
            <ScheduleList />
          </div>
        </div>
      </div>
    </>
  );
};

export default VendorCalendar;