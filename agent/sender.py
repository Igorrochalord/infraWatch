from typing import Any, Dict

import requests


class MetricSender:
    def __init__(self, api_url: str, timeout_seconds: int, verify_ssl: bool) -> None:
        self.api_url = api_url
        self.timeout_seconds = timeout_seconds
        self.verify_ssl = verify_ssl
        self.session = requests.Session()

    def send(self, payload: Dict[str, Any]) -> requests.Response:
        api_key = payload.get('apiKey', '')
        headers = {
            'Content-Type': 'application/json',
            'X-API-Key': str(api_key),
        }

        response = self.session.post(
            self.api_url,
            json=payload,
            headers=headers,
            timeout=self.timeout_seconds,
            verify=self.verify_ssl,
        )
        response.raise_for_status()
        return response
