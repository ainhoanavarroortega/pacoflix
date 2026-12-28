#!/usr/bin/env bash
set -euo pipefail

psql -X -v ON_ERROR_STOP=1 -f tests/db/gift-envelopes.sql
recipient='00000000-0000-0000-0000-000000000001'
envelope_id=$(psql -XAt -c "select id from pacoflix_gifts.envelopes where message = 'Mensaje de prueba'")
output_dir=$(mktemp -d)
trap 'rm -f -- "$output_dir/first" "$output_dir/second"; rmdir -- "$output_dir"' EXIT

open_envelope() {
  psql -XAtq -v ON_ERROR_STOP=1 <<SQL
begin;
set local role authenticated;
set local request.jwt.claim.sub = '$recipient';
select opened_at, message, card_code from public.open_gift_envelope_with_card('$envelope_id');
do \$\$ begin perform pg_sleep($1); end \$\$;
commit;
SQL
}

open_envelope 1 > "$output_dir/first" &
first_connection=$!
open_envelope 1 > "$output_dir/second" &
second_connection=$!
wait "$first_connection"
wait "$second_connection"

grep -Eq '\|Mensaje de prueba\|(orbita|marea|relampago|eclipse)$' "$output_dir/first"
cmp "$output_dir/first" "$output_dir/second"
psql -XAtq -v ON_ERROR_STOP=1 -c "select opened_at, message, card_code from pacoflix_gifts.envelopes where id = '$envelope_id'" | cmp "$output_dir/first" -
