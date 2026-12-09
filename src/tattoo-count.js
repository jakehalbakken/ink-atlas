// How many tattoos a saved copy holds, in words (pure). Samples are left out, and art waiting to be placed is counted (QA batch 99).
export const tatText = (n, real, waiting = 0) => { const k = real == null ? n : real, w = waiting > 0 ? `${waiting} waiting to be placed` : ''; return k ? `${k} tattoo${k === 1 ? '' : 's'}${w ? ', ' + w : ''}` : w || (n ? 'Only the samples' : 'No tattoos'); };
