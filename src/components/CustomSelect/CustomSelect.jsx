import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const CustomSelect = ({
  id,
  name,
  value,
  options = [],
  placeholder = '',
  hasError = false,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);
  const wrapRef = useRef(null);
  const listRef = useRef(null);

  const selectedOption = options.find(
    (opt) => String(opt.value) === String(value)
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const currentIdx = options.findIndex(
        (opt) => String(opt.value) === String(value)
      );
      setHighlightedIdx(currentIdx >= 0 ? currentIdx : 0);
    }
  }, [isOpen, options, value]);

  useEffect(() => {
    if (!isOpen || highlightedIdx < 0 || !listRef.current) return;
    const itemEl = listRef.current.children[highlightedIdx];
    if (itemEl && itemEl.scrollIntoView) {
      itemEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIdx, isOpen]);

  const commitSelection = (optValue) => {
    onChange({ target: { name, value: optValue } });
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else if (highlightedIdx >= 0 && options[highlightedIdx]) {
        commitSelection(options[highlightedIdx].value);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else {
        setHighlightedIdx((prev) =>
          prev < options.length - 1 ? prev + 1 : 0
        );
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else {
        setHighlightedIdx((prev) =>
          prev > 0 ? prev - 1 : options.length - 1
        );
      }
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`custom-select-wrap ${isOpen ? 'is-open' : ''}`}
    >
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-invalid={hasError}
        className={`custom-select-trigger ${
          !selectedOption ? 'placeholder-empty' : ''
        } ${isOpen ? 'trigger-focused' : ''} ${
          hasError ? 'input-invalid' : ''
        }`}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
      >
        <span className="custom-select-label">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span
          className={`css-caret ${isOpen ? 'rotated' : ''}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.ul
            ref={listRef}
            role="listbox"
            className="custom-select-menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
          >
            {options.map((opt, idx) => {
              const isSelected = String(opt.value) === String(value);
              const isHighlighted = idx === highlightedIdx;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  className={`custom-select-option ${
                    isSelected ? 'is-selected' : ''
                  } ${isHighlighted ? 'is-highlighted' : ''}`}
                  onMouseEnter={() => setHighlightedIdx(idx)}
                  onClick={() => commitSelection(opt.value)}
                >
                  <span className="custom-select-opt-text">{opt.label}</span>
                  {isSelected && <span className="selected-dot" />}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CustomSelect;
