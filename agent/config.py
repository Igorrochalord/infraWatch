from dataclasses import dataclass
import os

from dotenv import load_dotenv


load_dotenv()


@dataclass(frozen=True)
class AgentConfig:
    api_url: str
    api_key: str
    interval_seconds: int
    request_timeout_seconds: int
    verify_ssl: bool



def _parse_bool(value: str, default: bool = True) -> bool:
    normalized = value.strip().lower() if value else ''
    if normalized in {'1', 'true', 'yes', 'y', 'on'}:
        return True
    if normalized in {'0', 'false', 'no', 'n', 'off'}:
        return False
    return default



def get_config() -> AgentConfig:
    api_url = os.getenv('INFRAWATCH_API_URL', 'http://localhost:3000/metrics/ingest').strip()
    api_key = os.getenv('INFRAWATCH_API_KEY', '').strip()

    if not api_key:
        raise ValueError('INFRAWATCH_API_KEY não configurada.')

    interval_seconds = int(os.getenv('INFRAWATCH_INTERVAL_SECONDS', '10'))
    timeout_seconds = int(os.getenv('INFRAWATCH_REQUEST_TIMEOUT_SECONDS', '5'))
    verify_ssl = _parse_bool(os.getenv('INFRAWATCH_VERIFY_SSL', 'true'), True)

    if interval_seconds < 1:
        raise ValueError('INFRAWATCH_INTERVAL_SECONDS deve ser >= 1.')

    return AgentConfig(
        api_url=api_url,
        api_key=api_key,
        interval_seconds=interval_seconds,
        request_timeout_seconds=timeout_seconds,
        verify_ssl=verify_ssl,
    )
