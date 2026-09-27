import { useState, useMemo } from 'react'
import { CategoryIcon } from './CategoryIcon'
import './CategorySidebar.css'

interface Props {
  categories: readonly string[]
  active: string
  onSelect: (c: string) => void
  counts: Record<string, number>
  total: number
}

interface CategoryNode {
  name: string
  fullPath: string
  count: number
  children: CategoryNode[]
}

/**
 * Build a tree from flat category strings like "Parent > Child > Grandchild"
 */
function buildCategoryTree(categories: readonly string[], counts: Record<string, number>): CategoryNode[] {
  const root: CategoryNode[] = []
  
  for (const cat of categories) {
    if (cat === 'All') continue
    
    const parts = cat.split(' > ').map(p => p.trim())
    let currentLevel = root
    let pathSoFar = ''
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      pathSoFar = pathSoFar ? `${pathSoFar} > ${part}` : part
      
      let existing = currentLevel.find(n => n.name === part)
      if (!existing) {
        existing = {
          name: part,
          fullPath: pathSoFar,
          count: 0,
          children: []
        }
        currentLevel.push(existing)
      }
      
      // Add count if this is the full category path
      if (pathSoFar === cat) {
        existing.count = counts[cat] ?? 0
      }
      
      currentLevel = existing.children
    }
  }
  
  // Sort alphabetically
  const sortNodes = (nodes: CategoryNode[]) => {
    nodes.sort((a, b) => a.name.localeCompare(b.name))
    nodes.forEach(n => sortNodes(n.children))
  }
  sortNodes(root)
  
  return root
}

/**
 * Get total count for a node including all descendants
 */
function getTotalCount(node: CategoryNode, counts: Record<string, number>): number {
  let total = node.count
  for (const child of node.children) {
    total += getTotalCount(child, counts)
  }
  return total
}

interface CategoryItemProps {
  node: CategoryNode
  counts: Record<string, number>
  active: string
  onSelect: (c: string) => void
  depth: number
  expandedPaths: Set<string>
  toggleExpand: (path: string) => void
}

function CategoryItem({ node, counts, active, onSelect, depth, expandedPaths, toggleExpand }: CategoryItemProps) {
  const hasChildren = node.children.length > 0
  const isExpanded = expandedPaths.has(node.fullPath)
  const totalCount = getTotalCount(node, counts)
  
  // Check if this node or any descendant is active
  const isActive = active === node.fullPath
  const isDescendantActive = active.startsWith(node.fullPath + ' > ')
  
  const handleClick = () => {
    if (hasChildren) {
      toggleExpand(node.fullPath)
    }
    onSelect(node.fullPath)
  }

  return (
    <>
      <button
        type="button"
        className={`cat-item ${isActive ? 'active' : ''} ${isDescendantActive ? 'has-active-child' : ''}`}
        style={{ paddingLeft: depth === 0 ? '12px' : `${12 + depth * 16}px` }}
        aria-current={isActive}
        onClick={handleClick}
      >
        {depth === 0 && (
          <span className="cat-icon" aria-hidden="true">
            <CategoryIcon category={node.name} />
          </span>
        )}
        <span className="cat-label">{node.name}</span>
        {hasChildren && (
          <span className={`cat-expand ${isExpanded ? 'expanded' : ''}`} aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 9 6 6 6-6"/>
            </svg>
          </span>
        )}
        <span className="cat-count">{totalCount}</span>
      </button>
      
      {hasChildren && isExpanded && (
        <div className="cat-children">
          {node.children.map(child => (
            <CategoryItem
              key={child.fullPath}
              node={child}
              counts={counts}
              active={active}
              onSelect={onSelect}
              depth={depth + 1}
              expandedPaths={expandedPaths}
              toggleExpand={toggleExpand}
            />
          ))}
        </div>
      )}
    </>
  )
}

export function CategorySidebar({ categories, active, onSelect, counts, total }: Props) {
  const [open, setOpen] = useState(false)
  
  // Track which parent categories are expanded
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(() => {
    // Auto-expand the path to the active category
    const expanded = new Set<string>()
    if (active && active !== 'All') {
      const parts = active.split(' > ')
      let path = ''
      for (const part of parts) {
        path = path ? `${path} > ${part}` : part
        expanded.add(path)
      }
    }
    return expanded
  })
  
  const toggleExpand = (path: string) => {
    setExpandedPaths(prev => {
      const next = new Set(prev)
      if (next.has(path)) {
        // Collapse this and all children
        for (const p of prev) {
          if (p === path || p.startsWith(path + ' > ')) {
            next.delete(p)
          }
        }
      } else {
        next.add(path)
      }
      return next
    })
  }
  
  const categoryTree = useMemo(
    () => buildCategoryTree(categories, counts),
    [categories, counts]
  )

  const handleSelectAll = () => {
    onSelect('All')
    setOpen(false)
  }

  return (
    <>
      {/* Mobile toggle */}
      <button
        type="button"
        className="cat-toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        Categories
        <span className="cat-toggle-active">{active === 'All' ? 'All' : active.split(' > ').pop()}</span>
      </button>

      <aside className={`cat-sidebar ${open ? 'open' : ''}`} aria-label="Categories">
        <div className="cat-sidebar-head">
          <span>Categories</span>
          {active !== 'All' && (
            <button type="button" className="cat-clear" onClick={handleSelectAll}>
              Clear all
            </button>
          )}
        </div>
        <nav className="cat-list">
          {/* All products */}
          <button
            type="button"
            className={`cat-item ${active === 'All' ? 'active' : ''}`}
            aria-current={active === 'All'}
            onClick={handleSelectAll}
          >
            <span className="cat-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
                strokeLinejoin="round">
                <rect x="4" y="4" width="7" height="7" rx="1.4" />
                <rect x="13" y="4" width="7" height="7" rx="1.4" />
                <rect x="4" y="13" width="7" height="7" rx="1.4" />
                <rect x="13" y="13" width="7" height="7" rx="1.4" />
              </svg>
            </span>
            <span className="cat-label">All</span>
            <span className="cat-count">{total}</span>
          </button>
          
          {/* Category tree */}
          {categoryTree.map(node => (
            <CategoryItem
              key={node.fullPath}
              node={node}
              counts={counts}
              active={active}
              onSelect={(c) => {
                onSelect(c)
                setOpen(false)
              }}
              depth={0}
              expandedPaths={expandedPaths}
              toggleExpand={toggleExpand}
            />
          ))}
        </nav>
      </aside>
    </>
  )
}
