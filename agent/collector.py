import platform
import socket
import time
from typing import Dict, Any

import psutil


class MetricCollector:
    def __init__(self) -> None:
        self._last_net = psutil.net_io_counters()

    @staticmethod
    def _hostname() -> str:
        return socket.gethostname()

    @staticmethod
    def _os() -> str:
        return f"{platform.system()} {platform.release()}"

    @staticmethod
    def _primary_ip() -> str:
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
                sock.connect(('8.8.8.8', 80))
                return sock.getsockname()[0]
        except OSError:
            return '127.0.0.1'

    @staticmethod
    def _uptime_seconds() -> int:
        return int(time.time() - psutil.boot_time())

    def collect(self, api_key: str) -> Dict[str, Any]:
        vm = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        net = psutil.net_io_counters()

        payload = {
            'apiKey': api_key,
            'hostname': self._hostname(),
            'os': self._os(),
            'ip': self._primary_ip(),
            'cpu': round(psutil.cpu_percent(interval=0.3), 2),
            'memory': round(vm.percent, 2),
            'disk': round(disk.percent, 2),
            'network': {
                'sent': int(net.bytes_sent),
                'recv': int(net.bytes_recv),
            },
            'uptime': self._uptime_seconds(),
            'processes': len(psutil.pids()),
        }

        self._last_net = net
        return payload
