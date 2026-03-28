import { useState, useRef, useEffect } from 'react'
import Button from '../ui/Button'
import QuickPatientCreateModal from './QuickPatientCreateModal'

function PatientSelector({
  selectedPatient,
  onSelectPatient,
  searchPlaceholder = 'Search patients by name or phone...',
  disabled = false,
  minSearchLength = 2,
  onSearch,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const searchRef = useRef(null)
  const inputRef = useRef(null)
  const debounceRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setShowResults(false)
        inputRef.current?.blur()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  const handleSearchChange = (e) => {
    const query = e.target.value
    setSearchQuery(query)
    setFocusedIndex(-1)

    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    if (query.length < minSearchLength) {
      setSearchResults([])
      setShowResults(false)
      return
    }

    setShowResults(true)
    setIsSearching(true)

    debounceRef.current = setTimeout(async () => {
      try {
        const results = await onSearch(query)
        setSearchResults(results || [])
      } catch (error) {
        console.error('Search failed:', error)
        setSearchResults([])
      } finally {
        setIsSearching(false)
      }
    }, 300)
  }

  const handleSelectPatient = (patient) => {
    onSelectPatient(patient)
    setSearchQuery('')
    setSearchResults([])
    setShowResults(false)
  }

  const handleClearPatient = () => {
    onSelectPatient(null)
    setSearchQuery('')
    setSearchResults([])
  }

  const handleKeyDown = (e) => {
    if (!showResults || searchResults.length === 0) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setFocusedIndex((prev) => Math.min(prev + 1, searchResults.length))
        break
      case 'ArrowUp':
        e.preventDefault()
        setFocusedIndex((prev) => Math.max(prev - 1, 0))
        break
      case 'Enter':
        e.preventDefault()
        if (focusedIndex >= 0 && focusedIndex < searchResults.length) {
          handleSelectPatient(searchResults[focusedIndex])
        } else if (focusedIndex === searchResults.length) {
          setShowCreateModal(true)
          setShowResults(false)
        }
        break
    }
  }

  const handlePatientCreated = (patient) => {
    onSelectPatient(patient)
    setShowCreateModal(false)
    setSearchQuery('')
    setSearchResults([])
  }

  if (selectedPatient) {
    return (
      <div className="p-3 bg-surface-container-high rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-medium text-on-surface">{selectedPatient.name}</span>
            {selectedPatient.phone && (
              <span className="text-body-sm text-muted ml-2">{selectedPatient.phone}</span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={handleClearPatient}
            disabled={disabled}
          >
            Change
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div ref={searchRef} className="relative">
        <div className="relative">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="form-input pl-10 pr-10"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyDown={handleKeyDown}
            onFocus={() => searchQuery.length >= minSearchLength && setShowResults(true)}
            disabled={disabled}
            autoComplete="off"
            aria-label="Search patients"
            aria-expanded={showResults}
            aria-haspopup="listbox"
          />
          {isSearching && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <svg
                className="animate-spin w-5 h-5 text-muted"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            </div>
          )}
        </div>

        {showResults && (
          <div
            className="absolute top-full left-0 right-0 bg-surface-container-lowest rounded-lg shadow-ambient max-h-60 overflow-y-auto z-10 mt-1"
            role="listbox"
            aria-label="Patient search results"
          >
            {searchResults.length === 0 && !isSearching ? (
              <div className="p-4 text-center">
                <p className="text-muted mb-2">No patients found</p>
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={() => {
                    setShowCreateModal(true)
                    setShowResults(false)
                  }}
                >
                  Create "{searchQuery}"
                </Button>
              </div>
            ) : (
              <>
                {searchResults.map((patient, index) => (
                  <button
                    key={patient.id}
                    type="button"
                    className={`w-full text-left p-3 cursor-pointer transition-colors flex items-center gap-3 ${
                      focusedIndex === index
                        ? 'bg-primary-light'
                        : 'hover:bg-surface-container-high'
                    }`}
                    onClick={() => handleSelectPatient(patient)}
                    onMouseEnter={() => setFocusedIndex(index)}
                    role="option"
                    aria-selected={focusedIndex === index}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-on-surface truncate">
                        {patient.name}
                      </div>
                      <div className="text-body-sm text-muted truncate">
                        {patient.phone}
                        {patient.email && <span className="ml-2">{patient.email}</span>}
                      </div>
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  className={`w-full text-left p-3 cursor-pointer transition-colors border-t border-outline ${
                    focusedIndex === searchResults.length
                      ? 'bg-primary-light'
                      : 'hover:bg-surface-container-high'
                  }`}
                  onClick={() => {
                    setShowCreateModal(true)
                    setShowResults(false)
                  }}
                  onMouseEnter={() => setFocusedIndex(searchResults.length)}
                >
                  <div className="flex items-center gap-2 text-primary">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-4 h-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4.5v15m7.5-7.5h-15"
                      />
                    </svg>
                    Create new patient
                  </div>
                </button>
              </>
            )}
          </div>
        )}

        {searchQuery.length > 0 && searchQuery.length < minSearchLength && (
          <p className="text-body-sm text-muted mt-1">
            Type at least {minSearchLength} characters to search
          </p>
        )}
      </div>

      <QuickPatientCreateModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={handlePatientCreated}
        initialName={searchQuery}
      />
    </>
  )
}

export default PatientSelector
