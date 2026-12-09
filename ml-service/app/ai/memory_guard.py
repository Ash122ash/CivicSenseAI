"""Memory guard and single-thread runtime limits for local/low-RAM ONNX inference."""

import os
import gc
import sys
import ctypes
import logging

logger = logging.getLogger("civicsense.memory_guard")

os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")
os.environ.setdefault("VECLIB_MAXIMUM_THREADS", "1")
os.environ.setdefault("NUMEXPR_NUM_THREADS", "1")


def apply_thread_and_runtime_limits() -> None:
    """Cap numerical libraries to single-threaded execution."""
    if "torch" in sys.modules:
        try:
            torch = sys.modules["torch"]
            torch.set_num_threads(1)
            torch.set_num_interop_threads(1)
        except Exception:
            pass


def release_system_memory(label: str = "general") -> None:
    """Force garbage collection and release glibc arena memory on Linux."""
    collected = gc.collect()
    trimmed = False
    try:
        libc = ctypes.CDLL("libc.so.6")
        if hasattr(libc, "malloc_trim"):
            trimmed = libc.malloc_trim(0) == 1
    except Exception:
        pass
    logger.debug("[%s] Memory cleanup: gc=%d, malloc_trim=%s", label, collected, trimmed)
