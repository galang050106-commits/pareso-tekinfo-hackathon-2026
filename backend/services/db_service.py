"""Database service wrapper: MySQL XAMPP primary with automatic SQLite fallback."""

from __future__ import annotations

import logging
import os
from typing import Any

from database import db as sqlite_db
from database import mysql_db

logger = logging.getLogger("pareso.db")

_ACTIVE_BACKEND: str = "sqlite"


def get_db_backend() -> str:
    """Return currently active database backend ('mysql' or 'sqlite')."""
    return _ACTIVE_BACKEND


def _prefer_mysql() -> bool:
    engine_pref = os.getenv("DB_ENGINE", "auto").strip().lower()
    return engine_pref != "sqlite"


def init_active_db(seed_demo: bool = True) -> str:
    """Initialize MySQL XAMPP if reachable, otherwise fall back cleanly to SQLite."""
    global _ACTIVE_BACKEND

    if _prefer_mysql():
        try:
            mysql_db.init_mysql_db(seed_demo=seed_demo)
            _ACTIVE_BACKEND = "mysql"
            logger.info("Connected to MySQL XAMPP database 'pareso_db'.")
            return _ACTIVE_BACKEND
        except Exception as exc:
            logger.warning("MySQL XAMPP unavailable (%s). Falling back to SQLite.", exc)

    sqlite_db.init_db(seed_demo=seed_demo)
    _ACTIVE_BACKEND = "sqlite"
    logger.info("SQLite fallback active at database/pareso.db.")
    return _ACTIVE_BACKEND


def _backend_module() -> Any:
    return mysql_db if _ACTIVE_BACKEND == "mysql" else sqlite_db


def get_or_create_active_session(
    region: str = "padang",
    fase: str = "fase_a",
    topik: str = "Praktik Etika Tutur Mulok Minangkabau",
) -> int:
    """Return latest session ID or create a default session safely."""
    global _ACTIVE_BACKEND
    try:
        mod = _backend_module()
        sessions = mod.list_sessions()
        if sessions:
            return int(sessions[0]["id"])
        return int(
            mod.create_session(
                sekolah="SDN 01 Padang",
                kelas=f"Kelas ({fase.replace('_', ' ').title()})",
                fase=fase,
                daerah_id=region,
                topik=topik,
            )
        )
    except Exception:
        # Automatic runtime failover if MySQL stops mid-demo
        if _ACTIVE_BACKEND == "mysql":
            _ACTIVE_BACKEND = "sqlite"
            sqlite_db.init_db(seed_demo=True)
            sessions = sqlite_db.list_sessions()
            return int(sessions[0]["id"]) if sessions else 1
        raise


def log_evaluation(
    sesi_id: int | None,
    nama_siswa: str,
    eval_result: dict[str, Any],
    mode_pengguna: str = "guru",
    fase: str = "fase_a",
    region: str = "padang",
) -> int | None:
    """Persist an evaluation result without ever crashing the API caller."""
    global _ACTIVE_BACKEND
    try:
        target_sesi = sesi_id or get_or_create_active_session(region=region, fase=fase)
        return int(
            _backend_module().log_evaluation(
                sesi_id=target_sesi,
                nama_siswa=nama_siswa,
                eval_result=eval_result,
                mode_pengguna=mode_pengguna,
                fase=fase,
            )
        )
    except Exception as exc:
        logger.warning("Primary DB log_evaluation failed (%s), trying SQLite fallback.", exc)
        try:
            _ACTIVE_BACKEND = "sqlite"
            sqlite_db.init_db(seed_demo=True)
            target_sesi = sesi_id or get_or_create_active_session(region=region, fase=fase)
            return int(
                sqlite_db.log_evaluation(
                    sesi_id=target_sesi,
                    nama_siswa=nama_siswa,
                    eval_result=eval_result,
                    mode_pengguna=mode_pengguna,
                    fase=fase,
                )
            )
        except Exception as inner_exc:
            logger.error("SQLite fallback log_evaluation failed: %s", inner_exc)
            return None


def get_session_kktp_report(sesi_id: int | None = None) -> dict[str, Any] | None:
    target = sesi_id or get_or_create_active_session()
    return _backend_module().get_session_kktp_report(target)


def save_parent_card(
    sesi_id: int | None,
    judul: str,
    ringkasan: str,
    kosakata: list[str],
    pertanyaan_pemantik: list[str],
) -> int | None:
    try:
        target = sesi_id or get_or_create_active_session()
        return int(_backend_module().save_parent_card(target, judul, ringkasan, kosakata, pertanyaan_pemantik))
    except Exception as exc:
        logger.warning("save_parent_card warning: %s", exc)
        return None


def reset_demo_session() -> int:
    """Reset session tables cleanly on active DB (and sync SQLite fallback)."""
    sid = int(_backend_module().reset_demo_session())
    if _ACTIVE_BACKEND == "mysql":
        try:
            sqlite_db.init_db(seed_demo=True)
            sqlite_db.reset_demo_session()
        except Exception:
            pass
    return sid
