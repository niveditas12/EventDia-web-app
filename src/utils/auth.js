export const saveLoginData = ({ token, user }) => {
  localStorage.setItem("authToken", token);
  localStorage.setItem("userData", JSON.stringify(user));
};

export const getToken = () => {
  const token = localStorage.getItem("authToken");
  return token;
};

export const getUser = () => {
  const userData = localStorage.getItem("userData");
  return userData ? JSON.parse(userData) : null;
};

export const logout = () => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("userData");
  localStorage.removeItem("rememberMe");
  
  localStorage.removeItem("dashboardState");
  localStorage.removeItem("lastActiveTime");
  
  sessionStorage.clear();
  
  clearCookies();
  
  window.location.href = '/';

};

const clearCookies = () => {
  const cookies = document.cookie.split(";");
  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i];
    const eqPos = cookie.indexOf("=");
    const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
    document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
  }
};

export const isTokenValid = () => {
  const token = getToken();
  if (!token) return false;
  
  try {
    if (token.length < 10) return false
    return true;
  } catch {
    return false;
  }
};