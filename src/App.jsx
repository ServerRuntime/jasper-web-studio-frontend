import React, { useState } from 'react'
import Toolbar from './components/Toolbar/Toolbar'
import LeftPanel from './components/LeftPanel/LeftPanel'
import DesignCanvas from './components/Canvas/DesignCanvas'
import PropertiesPanel from './components/PropertiesPanel/PropertiesPanel'
import styles from './App.module.css'

export default function App() {
  const [activeLeftTab, setActiveLeftTab] = useState('elements') // 'elements' | 'fpv'

  return (
    <div className={styles.app}>
      <Toolbar />
      <div className={styles.workspace}>
        <LeftPanel activeTab={activeLeftTab} onTabChange={setActiveLeftTab} />
        <DesignCanvas />
        <PropertiesPanel />
      </div>
    </div>
  )
}
