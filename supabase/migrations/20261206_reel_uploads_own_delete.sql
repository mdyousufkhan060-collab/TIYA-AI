-- Dec 6 2026 (owner): ROSE's clean-up (adminCleanup.ts) may delete a person's OWN sent-up videos after his "হ্যাঁ"
create policy reel_uploads_own_delete on storage.objects for delete to authenticated
  using (bucket_id = 'reel-uploads' and (storage.foldername(name))[1] = (auth.uid())::text);
