-- SporeBound rename: new salt for LAN network keys
--
-- Paste this whole file into the Supabase SQL Editor and press Run. It is safe to run more than once.
--
-- Why: the game was renamed from FungDung to SporeBound. The hash salt for network keys still
-- carried the old name ('fungdung-lan:'). This redefines net_key_of, the only function that
-- builds the hash (caller_net_key and caller_net_keys call it), with the salt 'sporebound-lan:'.
-- Signature, volatility, security and grants are unchanged.
--
-- Effect: keys of lobbies created before this runs no longer match new keys, so for a minute at
-- most an old LAN lobby may not be tagged LAN. Lobbies drop out of the list 45 seconds after their
-- host stops sending heartbeats, and a host's new lobby gets new keys. Nothing else changes.

begin;

create or replace function public.net_key_of(p_addr text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
    addr inet;
    key text;
begin
    if p_addr is null or char_length(p_addr) > 64 then
        return null;
    end if;
    begin
        addr := regexp_replace(trim(p_addr), '^::ffff:', '', 'i')::inet;
    exception when others then
        return null;
    end;

    if family(addr) = 6 then
        if addr <<= 'fc00::/7' or addr <<= 'fe80::/10' or addr <<= '::1/128' or addr <<= '::/128' then
            return null;
        end if;
        key := network(set_masklen(addr, 64))::text;
    else
        if addr <<= '10.0.0.0/8' or addr <<= '172.16.0.0/12' or addr <<= '192.168.0.0/16'
            or addr <<= '127.0.0.0/8' or addr <<= '169.254.0.0/16' or addr <<= '100.64.0.0/10'
            or addr <<= '0.0.0.0/8' then
            return null;
        end if;
        key := host(addr);
    end if;
    return encode(extensions.digest('sporebound-lan:' || key, 'sha256'), 'hex');
end;
$$;

revoke all on function public.net_key_of(text) from public, anon, authenticated;

commit;

-- Shows the result: one row, new_salt = true.
select position('sporebound-lan:' in pg_get_functiondef('public.net_key_of(text)'::regprocedure)) > 0 as new_salt;
