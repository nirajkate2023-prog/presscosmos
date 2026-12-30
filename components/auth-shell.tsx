import type { ReactNode } from 'react';
import { Aurora } from './ui';
export const AuthShell = ({ children }: { children: ReactNode }) => <div className="auth"><main>{children}</main><aside><Aurora /><h2>Real companies. Real news.</h2><ul className="ticks"><li>Every account confirms its email address</li><li>Every release is read by an editor</li><li>Every page names the company behind it</li></ul></aside></div>;
