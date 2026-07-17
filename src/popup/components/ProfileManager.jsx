import { useEffect, useState } from 'react'
import { PROFILE_BIO_KEY, getStorage, setStorage } from '../../shared/storage.js'

function ProfileManager() {
  const [bio, setBio] = useState('')
  const [status, setStatus] = useState('idle')

  useEffect(() => {
    let cancelled = false
    getStorage(PROFILE_BIO_KEY).then((result) => {
      if (!cancelled && result[PROFILE_BIO_KEY]) {
        setBio(result[PROFILE_BIO_KEY])
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleSave(event) {
    event.preventDefault()
    setStatus('saving')
    await setStorage({ [PROFILE_BIO_KEY]: bio })
    setStatus('saved')
  }

  return (
    <form onSubmit={handleSave}>
      <h4>About you</h4>
      <textarea
        rows={3}
        placeholder='e.g. "My name is Jane Doe, email jane@co.com, phone 555-1234, I live at 12 Elm St."'
        value={bio}
        onChange={(event) => {
          setBio(event.target.value)
          setStatus('idle')
        }}
      />
      <button type="submit" aria-busy={status === 'saving'}>
        Save
      </button>
      {status === 'saved' && <small>Saved.</small>}
    </form>
  )
}

export default ProfileManager
