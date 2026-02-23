import logging
import signal
import sys
import time

from collector import MetricCollector
from config import get_config
from sender import MetricSender


logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s | %(levelname)s | %(message)s',
)
logger = logging.getLogger('infrawatch-agent')

RUNNING = True



def _shutdown_handler(signum, frame):  # type: ignore[no-untyped-def]
    global RUNNING
    logger.info('Sinal recebido (%s). Finalizando agent...', signum)
    RUNNING = False



def run() -> int:
    try:
        config = get_config()
    except ValueError as exc:
        logger.error('Configuração inválida: %s', exc)
        return 2

    collector = MetricCollector()
    sender = MetricSender(
        api_url=config.api_url,
        timeout_seconds=config.request_timeout_seconds,
        verify_ssl=config.verify_ssl,
    )

    logger.info('InfraWatch Agent iniciado. Enviando para %s', config.api_url)

    while RUNNING:
        started_at = time.time()
        try:
            payload = collector.collect(config.api_key)
            sender.send(payload)
            logger.info(
                'Métrica enviada | host=%s cpu=%.2f mem=%.2f disk=%.2f',
                payload['hostname'],
                payload['cpu'],
                payload['memory'],
                payload['disk'],
            )
        except Exception as exc:  # noqa: BLE001
            logger.exception('Falha ao coletar/enviar métricas: %s', exc)

        elapsed = time.time() - started_at
        sleep_for = max(config.interval_seconds - elapsed, 0.0)
        time.sleep(sleep_for)

    return 0


if __name__ == '__main__':
    signal.signal(signal.SIGINT, _shutdown_handler)
    signal.signal(signal.SIGTERM, _shutdown_handler)
    sys.exit(run())
