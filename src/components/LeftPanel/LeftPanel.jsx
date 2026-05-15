import React, { useState } from 'react'
import ElementPalette from './ElementPalette'
import FPVPanel from './FPVPanel'
import styles from './LeftPanel.module.css'

export default function LeftPanel() {
  const [activeTab, setActiveTab] = useState('elements')

  return (
    <div className={styles.panel}>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'elements' ? styles.active : ''}`}
          onClick={() => setActiveTab('elements')}
        >
          🧩 Elementler
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'fpv' ? styles.active : ''}`}
          onClick={() => setActiveTab('fpv')}
        >
          📋 F/P/V
        </button>
      </div>

      <div className={styles.content}>
        {activeTab === 'elements' && <ElementPalette />}
        {activeTab === 'fpv' && <FPVPanel />}
      </div>
    </div>
  )
}
