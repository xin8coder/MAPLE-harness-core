from __future__ import annotations

import importlib.util
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('release_contents', ROOT / 'scripts/check_release_contents.py')
release_contents = importlib.util.module_from_spec(spec)
spec.loader.exec_module(release_contents)


def check_content(tmp_path, filename, content):
    (tmp_path / 'LICENSE').write_text('Required Notice: Copyright (c) 2026 Anonymous Authors\n')
    path = tmp_path / filename
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content)
    release_contents.check_files(tmp_path, [filename])


@pytest.mark.parametrize('filename', sorted(release_contents.PUBLIC_LINK_DOCUMENTS))
def test_public_guides_allow_only_documented_product_urls(tmp_path, filename):
    host = 'https://' + 'github.com/'
    project = host + 'xin8coder/' + 'MAPLE-harness-core'
    site = 'https://' + 'xin8coder.github.io/' + 'MAPLE-harness/'
    check_content(tmp_path, filename, project + '/releases/latest\n' + site)


@pytest.mark.parametrize('filename', ['src/example.py', 'docs/operations.md'])
def test_product_url_exception_does_not_apply_to_other_files(tmp_path, filename):
    url = 'https://' + 'github.com/' + 'xin8coder/' + 'MAPLE-harness-core'
    with pytest.raises(SystemExit, match='personal project URL'):
        check_content(tmp_path, filename, url)


def test_public_guides_still_reject_other_project_urls(tmp_path):
    url = 'https://' + 'github.com/' + 'someone/' + 'MAPLE-research'
    with pytest.raises(SystemExit, match='personal project URL'):
        check_content(tmp_path, 'README.md', url)


def test_public_guides_still_reject_machine_paths(tmp_path):
    path = '/' + 'home/' + 'example/' + 'workspace'
    with pytest.raises(SystemExit, match='machine-specific home path'):
        check_content(tmp_path, 'README.md', path)


def test_private_deployment_files_remain_excluded(tmp_path):
    with pytest.raises(SystemExit, match='private deployment configuration'):
        check_content(tmp_path, 'provider.env', 'PRIVATE_CONFIG=example')


@pytest.mark.parametrize('filename', ['front.env', 'llm.env', 'config.env', 'cloudflare-token',
                                     'deploy/secrets/example.txt', '.env.production'])
def test_sandbox_private_files_are_never_publishable(tmp_path, filename):
    with pytest.raises(SystemExit, match='private deployment configuration'):
        check_content(tmp_path, filename, 'example')


@pytest.mark.parametrize('label,prefix,length', [('provider API key', 'sk-', 32),
    ('GitHub access token', 'ghp_', 36), ('Hugging Face access token', 'hf_', 34)])
def test_token_checks_report_only_the_file_not_the_secret(tmp_path, label, prefix, length):
    value = prefix+'a'*length
    with pytest.raises(SystemExit, match=label) as error:
        check_content(tmp_path, 'example.py', value)
    assert value not in str(error.value)
