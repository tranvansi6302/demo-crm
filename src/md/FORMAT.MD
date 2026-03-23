/
 * Formats a Unix timestamp into a string with the format "mon day at h:mm am/pm"
 * All text is in lowercase.
 *
 * @param {number} timestamp The Unix timestamp in seconds.
 * @returns {string} The formatted date and time string.
 */
export const formatTimestampToShortDate = (timestamp: number) => {
  const date = new Date(timestamp * 1000);
  const monthNames = [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
  ];
  const month = monthNames[date.getMonth()];
  const day = date.getDate();
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "pm" : "am";

  hours = hours % 12;
  hours = hours ? hours : 12; // The hour '0' should be '12'
  const formattedMinutes = minutes < 10 ? "0" + minutes : minutes;

  return `${month} ${day} at ${hours}:${formattedMinutes} ${ampm}`;
};

export const formatTimeAgo = (timestamp: number) => {
  const now = Date.now();
  const seconds = Math.floor((now - timestamp * 1000) / 1000);

  // Time intervals in seconds
  const minute = 60;
  const hour = minute * 60;
  const day = hour * 24;
  const week = day * 7;
  const month = day * 30;
  const year = day * 365;

  if (seconds < minute) {
    return "just now";
  } else if (seconds < hour) {
    const minutes = Math.floor(seconds / minute);
    return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  } else if (seconds < day) {
    const hours = Math.floor(seconds / hour);
    return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  } else if (seconds < week) {
    const days = Math.floor(seconds / day);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  } else if (seconds < month) {
    const weeks = Math.floor(seconds / week);
    return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
  } else if (seconds < year) {
    const months = Math.floor(seconds / month);
    return `${months} month${months > 1 ? "s" : ""} ago`;
  } else {
    const years = Math.floor(seconds / year);
    return `${years} year${years > 1 ? "s" : ""} ago`;
  }
};

export const getRemainingTime = (endDate: number): string => {
  const now = Date.now();
  const end = endDate < 1e12 ? endDate * 1000 : endDate;
  const diff = end - now;

  if (diff <= 0) return "expired";

  const days = diff / (1000 * 60 * 60 * 24);
  if (days >= 1) {
    return `${Math.floor(days)} day${
      Math.floor(days) > 1 ? "s" : ""
    } remaining`;
  }

  const hours = diff / (1000 * 60 * 60);
  return `${Math.ceil(hours)} hour${Math.ceil(hours) > 1 ? "s" : ""} remaining`;
};

/
 * Định dạng timestamp (số mili giây) hoặc đối tượng Date thành chuỗi "dd/mm/yyyy".
 * @param {number | Date} timestamp - Timestamp hoặc đối tượng Date.
 * @returns {string} Chuỗi ngày tháng đã được định dạng.
 */
export const formatDate = (timestamp: number) => {
  const date = new Date(timestamp * 1000);
  const monthNames = [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
  ];

  const day = String(date.getDate()).padStart(2, "0"); // Format to 2 digits
  const month = monthNames[date.getMonth()];

  return ${day} ${month} ${date.getFullYear()}; // Returns "02 mar" format
};