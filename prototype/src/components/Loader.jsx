import React from 'react';
import { motion } from 'framer-motion';
import Tiffin from './Tiffin.jsx';

/** The one loading state: the dabba hops while you wait. */
export default function Loader({ label, sub, dark, size = 62 }) {
  return (
    <div className="center col" role="status" style={{ gap: 18, color: dark ? '#fff' : 'var(--ink-1)', textAlign: 'center' }}>
      <motion.div
        className="loader-hop"
        animate={{ y: [0, -16, 0], scaleY: [0.94, 1.04, 0.94] }}
        transition={{ duration: 0.62, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '50% 100%' }}
      >
        <Tiffin size={size} />
      </motion.div>
      <div>
        <div className="t-h2">{label}</div>
        {sub && <div className="t-bodys" style={{ marginTop: 4, opacity: 0.72 }}>{sub}</div>}
      </div>
    </div>
  );
}
