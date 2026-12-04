// Demo accounts are published on the Sauce Demo login page.

export interface LoginCase {
  title: string;
  username: string;
  /** Omit to use the configured demo password. */
  password?: string;
  /** Omit when the login should succeed. */
  error?: string;
}

export const loginCases: LoginCase[] = [
  { title: 'standard user reaches the product list', username: 'standard_user' },
  { title: 'performance glitch user still logs in', username: 'performance_glitch_user' },
  {
    title: 'locked out user is blocked',
    username: 'locked_out_user',
    error: 'Epic sadface: Sorry, this user has been locked out.',
  },
  {
    title: 'wrong password is rejected',
    username: 'standard_user',
    password: 'not_the_password',
    error: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    title: 'unknown user is rejected',
    username: 'no_such_user',
    error: 'Epic sadface: Username and password do not match any user in this service',
  },
  { title: 'empty username is required', username: '', error: 'Epic sadface: Username is required' },
  {
    title: 'empty password is required',
    username: 'standard_user',
    password: '',
    error: 'Epic sadface: Password is required',
  },
];
