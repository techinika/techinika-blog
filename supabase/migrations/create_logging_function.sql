-- Create function to log changes
CREATE OR REPLACE FUNCTION public.log_changes()
RETURNS TRIGGER AS $$
DECLARE
  old_data jsonb := NULL;
  new_data jsonb := NULL;
  user_id uuid := NULL;
BEGIN
  -- Get the current user ID if available
  BEGIN
    user_id := auth.uid();
  EXCEPTION WHEN OTHERS THEN
    user_id := NULL;
  END;

  IF (TG_OP = 'INSERT') THEN
    new_data := to_jsonb(NEW);
    INSERT INTO public.logs (table_name, record_id, action, old_data, new_data, user_id)
    VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', NULL, new_data, user_id);
    RETURN NEW;
  ELSIF (TG_OP = 'UPDATE') THEN
    old_data := to_jsonb(OLD);
    new_data := to_jsonb(NEW);
    INSERT INTO public.logs (table_name, record_id, action, old_data, new_data, user_id)
    VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', old_data, new_data, user_id);
    RETURN NEW;
  ELSIF (TG_OP = 'DELETE') THEN
    old_data := to_jsonb(OLD);
    INSERT INTO public.logs (table_name, record_id, action, old_data, new_data, user_id)
    VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', old_data, NULL, user_id);
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers for main tables (add more as needed)
CREATE TRIGGER log_events_changes
AFTER INSERT OR UPDATE OR DELETE ON public.events
FOR EACH ROW EXECUTE FUNCTION public.log_changes();

CREATE TRIGGER log_event_registrations_changes
AFTER INSERT OR UPDATE OR DELETE ON public.event_registrations
FOR EACH ROW EXECUTE FUNCTION public.log_changes();

CREATE TRIGGER log_event_invoices_changes
AFTER INSERT OR UPDATE OR DELETE ON public.event_invoices
FOR EACH ROW EXECUTE FUNCTION public.log_changes();

CREATE TRIGGER log_user_events_changes
AFTER INSERT OR UPDATE OR DELETE ON public.user_events
FOR EACH ROW EXECUTE FUNCTION public.log_changes();

CREATE TRIGGER log_authors_changes
AFTER INSERT OR UPDATE OR DELETE ON public.authors
FOR EACH ROW EXECUTE FUNCTION public.log_changes();
